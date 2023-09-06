import { v2 as cloudinary } from 'cloudinary'
import { Readable } from 'stream';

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

    cloudinary.config({
        cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_KEY,
        api_secret: process.env.CLOUDINARY_SECRET,
        secure: true
    })

    const { slug } = req.query;
    const jsonString = JSON.stringify(req.body, null, 2)

    await uploadStringAsync(jsonString, slug)

    res.status(200).end()
};
