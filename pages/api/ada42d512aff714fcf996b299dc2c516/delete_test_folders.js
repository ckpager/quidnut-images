import { v2 as cloudinary } from 'cloudinary'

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
 
    let folders = await cloudinary.api.sub_folders('albums').then(resp => resp.folders)
    var folders_to_delete = folders.filter((f) => f.name.startsWith('test'))

    console.log("folders to delete: ", folders_to_delete)

    for (const folder of folders_to_delete) {
        console.log("prefix: ", folder)
        cloudinary.api
            .delete_resources_by_prefix(folder.path, { resource_type: "image" })
            .then(images_result => {
                console.log(images_result);

                cloudinary.api.delete_resources(folders_to_delete.map((f) => `${f.path}/info.json`),
                    { resource_type: "raw" })
                    .then(info_result => {
                        console.log(info_result)
                        
                        // Once all the folder's contents are gone, then delete the folder itself
                        cloudinary.api
                            .delete_folder(folder.path)
                            .then(folder_result => console.log(folder_result))
                            .catch(err => console.log("ERROR: ", err))
                    })
            })

    }

    res.status(200).json({ deleted: folders_to_delete })
}
