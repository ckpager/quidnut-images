// import { CldImage } from 'next-cloudinary';
import Link from '/src/Link';

import { AdvancedImage } from '@cloudinary/react';
import { Cloudinary } from '@cloudinary/url-gen';
import { scale } from "@cloudinary/url-gen/actions/resize";

const cld = new Cloudinary({
    cloud: {
        cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    },
    url: {
        secure: true // force https
    }
});
// const THUMB_WIDTH = 240

export default function QImage({ info }) {
    // const aspect_ratio = info.width / info.height
    // const height = Math.ceil(THUMB_WIDTH * aspect_ratio)
    
    // return (
    //     <Link href={img.toURL()} color="secondary" key={info.asset_id} data-lg-size={size}>
    //         <CldImage
    //             width={Math.floor(info.width)}
    //             height={height}
    //             src={info.public_id}>
    //         </CldImage>
    //     </Link>
    // )


    const thumb = cld.image(info.public_id).resize(scale().width(200));
    const img = cld.image(info.public_id).resize(scale().width(1600));
    const size = `${info.width}-${info.height}`

    return (
        <Link href={img.toURL()} color="secondary" key={info.asset_id} data-lg-size={size}>
            <AdvancedImage cldImg={thumb} />
        </Link>
    )
}
