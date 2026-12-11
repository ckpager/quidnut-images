import cloudinary from '/src/cloudinary'
import exifr from 'exifr'

const METADATA_KEYS = [
    "Caption-Abstract",
    "Description",
    "ImageDescription",
    "Headline",
    "ObjectName",
    "UserComment",
];

function extractFromCloudinaryMeta(meta) {
    if (!meta) return "";
    for (const key of METADATA_KEYS) {
        const val = typeof meta[key] === "string" ? meta[key].trim() : "";
        if (val) return val;
    }
    return "";
}

function extractFromExifr(parsed) {
    if (!parsed) return "";
    const candidates = [
        parsed.Caption,
        parsed.description,
        parsed.description && parsed.description.value,
        parsed.ImageDescription,
        parsed.Headline,
        parsed.ObjectName,
        parsed.UserComment,
    ];
    for (const candidate of candidates) {
        const val = typeof candidate === "string" ? candidate.trim() : "";
        if (val) return val;
    }
    return "";
}

async function fetchMissingCaption(key, source) {
    if (!source) return "";

    // 1. Try Cloudinary Admin API first (handles existing: true responses where widget omitted image_metadata)
    if (source.public_id) {
        try {
            const res = await cloudinary.api.resource(source.public_id, {
                image_metadata: true,
                media_metadata: true,
            });
            const caption = extractFromCloudinaryMeta(res.image_metadata || res.media_metadata);
            if (caption) return caption;
        } catch (err) {
            console.log("Cloudinary metadata fallback failed for", key, err?.message || err);
        }
    }

    // 2. Fallback: read embedded IPTC/XMP/EXIF directly from the uploaded image with exifr
    if (source.secure_url) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 5000);
            const resp = await fetch(source.secure_url, { signal: controller.signal });
            clearTimeout(timer);
            if (resp.ok) {
                const buf = Buffer.from(await resp.arrayBuffer());
                const parsed = await exifr.parse(buf, { iptc: true, xmp: true, exif: true });
                const caption = extractFromExifr(parsed);
                if (caption) return caption;
            }
        } catch (err) {
            console.log("exifr fallback failed for", key, err?.message || err);
        }
    }

    return "";
}

// Based on https://github.com/cloudinary/cloudinary_npm/issues/130#issuecomment-865314280
function uploadStringAsync(str, album_name) {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            {
                public_id: 'info.json',
                resource_type: 'raw',
                folder: `albums/${album_name}`
            },

            function onEnd(error, result) {
                if (error) {
                    console.log("ERROR:", error, result);
                    return reject(error)
                }

                console.log("Uploaded info.json:", str)
                resolve(result)
            }
        )
            .end(str)
    })
}

export default async function uploadInfoJSON(req, res) {
    if (req.method !== 'POST') {
        res.status(405).send({ message: 'Only POST requests allowed' })
        return
    }

    const { slug } = req.query;
    const { _image_sources, ...info } = req.body || {};

    if (info.captions && _image_sources) {
        const missingKeys = Object.entries(info.captions)
            .filter(([, val]) => typeof val !== "string" || !val.trim())
            .map(([key]) => key);

        if (missingKeys.length > 0) {
            await Promise.all(
                missingKeys.map(async (key) => {
                    const recovered = await fetchMissingCaption(key, _image_sources[key]);
                    if (recovered) {
                        info.captions[key] = recovered;
                    }
                })
            );
        }
    }

    const jsonString = JSON.stringify(info, null, 2)
    var status_code = 200

    await uploadStringAsync(jsonString, slug).then(async () => {
        const hook = process.env.BUILD_HOOK

        if (hook) {
            await fetch(hook, {
                method: 'POST',
                body: '{}'
            }).then(() => { status_code = 202; console.log("Site rebuild kicked off") })
        } else {
            console.log("No build hook, skipping site rebuild")
        }
    })

    res.status(status_code).end()
};
