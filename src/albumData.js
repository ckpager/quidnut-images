import cloudinary from "./cloudinary"
import Cache from 'ttl-file-cache'
import path from 'path'
import { groupBy } from './utils'

const kMAX_RESULTS = 500
const kCACHE_KEY = 'albums'
const kTTL = 30 // seconds

export default async function getAlbums() {
    var cache = new Cache({ ttl: kTTL })
    var cached_value = cache.get(kCACHE_KEY)
    var albums = {}

    if (!cached_value) {
        console.log("&&&& Fetching album data")
        let album_info = await getAllAlbumsInfo()

        // Only consider folders containing an info.plist
        const folders = Object.keys(album_info).map((f) => `folder=albums/${f}/*`)
        const folders_or = folders.join(" OR ")
        const search_query = `type=upload AND (${folders_or}) AND resource_type=image`

        console.log("*** Searching:", search_query)

        var all_images = [];
        var res = undefined;

        do {
            res = await cloudinary.search
                .expression(search_query)
                .next_cursor((res && res.next_cursor) || "")
                .max_results(kMAX_RESULTS)
                .execute()

            for (const image of res.resources) {
                // if (image.created_by !== null) {
                all_images.push(image)
                // }
            }
            // all_images.push(...res.resources)
            console.log("****", res.resources)
        } while (res && res.next_cursor);

        // console.log("++++", all_images)
        let grouped_images = groupBy(all_images, "folder")
        // console.log(grouped_images)

        Object.entries(grouped_images).forEach(async ([folder, images]) => {
            console.log("The key: ", folder)
            console.log("The value: ", images)
        
            let sorted_images = images.sort((a, b) => a.filename.localeCompare(b.filename))

            let album_slug = path.basename(folder)
            albums[album_slug] = {
                folder: folder,
                images: sorted_images,
                info: album_info[album_slug]
            }
        })

        console.log("==== Caching albums")
        cache.set(kCACHE_KEY, albums)
        // console.log("====", cache.get(kCACHE_KEY).parse())
    } else {
        console.log("==== Returning cached album data")
        // console.log(cache.get(kCACHE_KEY))
        albums = cached_value.parse()
    }

    return albums
}

export async function getAllAlbumsInfo() {
    let info_files = await cloudinary.search
        .expression(`type=upload AND folder=albums/* AND resource_type=raw AND filename=info.json`)
        .sort_by('public_id', 'asc')
        .max_results(kMAX_RESULTS)
        .execute()
        .then(resp => resp.resources)
    console.log("info_files:", info_files)

    var out_info = {}
    for (const item of info_files) {
        console.log(item.secure_url)
        let info = await fetch(item.secure_url).then(res => res.json())
        out_info[path.basename(item.folder)] = info
    }

    return out_info
}
