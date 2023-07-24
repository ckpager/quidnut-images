import { ImageListItem, ImageListItemBar, IconButton, Radio } from '@mui/material'
import { CldImage } from 'next-cloudinary';

export default function UploadThumb({ item, coverPhoto, setCoverPhoto }) {

    return (
        <ImageListItem
            key={item.original_filename}
            sx={{ width: 164 }}>
            <CldImage
                height={164}
                width={164}
                crop="thumb"
                src={item.public_id}
                loading="lazy"
                alt={item.original_filename}
                onClick={(event) => setCoverPhoto(event.target.alt)}
            />
            <ImageListItemBar
                title={item.original_filename}
                subtitle={item.image_metadata && item.image_metadata.Description}
                position="below"
                actionIcon={
                    <Radio
                        checked={coverPhoto === item.original_filename}
                        onChange={(event) => setCoverPhoto(event.target.value)}
                        value={item.original_filename}
                        name="uploadRadioButtons"
                        inputProps={{ 'aria-label': item.original_filename }}
                    />
                }
            />
        </ImageListItem>
    )
}
