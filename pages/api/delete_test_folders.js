import { v2 as cloudinary } from 'cloudinary'

function deleteAllWithPrefix(prefix) {
    return new Promise(async (resolve, reject) => {
        var promises = []
        let types = ["image", "raw"]

        for (const type of types) {
            promises.push(
                cloudinary.api.delete_resources_by_prefix(prefix, { resource_type: type })
                    .then(res => console.log("delete resources success:", res))
                    .catch(err => console.log("delete resources error:", err))
            )
        }

        Promise.all(promises).then(() => {
            resolve()
        })
    })
}


export default async function deleteTestFolders(req, res) {
    if (req.method !== 'GET') {
        res.status(405).send({ message: 'Only GET requests allowed' })
        return
    }

    cloudinary.config({
        cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_KEY,
        api_secret: process.env.CLOUDINARY_SECRET,
        secure: true
    })

    await deleteAllWithPrefix("albums/test")

    let folders = await cloudinary.api.sub_folders('albums').then(resp => resp.folders)
    var folders_to_delete = folders.filter((f) => f.name.startsWith('test'))

    console.log("folders to delete: ", folders_to_delete)

    for (const folder of folders_to_delete) {
        // Once all the folder's contents are gone, then delete the folder itself
        cloudinary.api
            .delete_folder(folder.path, { skip_backup: true })
            .then(folder_result => console.log(folder_result))
            .catch(err => console.log("ERROR: ", err))
    }

    res.status(200).json({ deleted: folders_to_delete })
}
