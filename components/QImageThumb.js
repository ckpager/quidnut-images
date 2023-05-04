import { CldImage } from 'next-cloudinary';

const MAX_HEIGHT = 150

export default function QImageThumb({ info }) {
    const aspect_ratio = info.width / info.height
    const width = Math.ceil(MAX_HEIGHT * aspect_ratio)
    return (
        <CldImage
            width={width}
            height={MAX_HEIGHT}
            src={info.public_id}>
        </CldImage>
    )
}
