import { v2 as cloudinary } from 'cloudinary'
import { Readable } from 'stream';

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

                console.log("SUCCESS!", result)
                resolve(result)
            }
        )
            .end(str)
    })
}

export default async function uploadInfoJSON(req, res) {
    console.log("enter upload info.json")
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
    console.log("JSON=", jsonString)

    await uploadStringAsync(jsonString, slug)
    console.log("upload complete")

    res.status(200).end()
};
