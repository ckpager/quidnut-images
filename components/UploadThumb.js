import { ImageListItem, ImageListItemBar, IconButton, Radio } from '@mui/material'
import { CldImage } from 'next-cloudinary';

export default function UploadThumb({ item, coverPhoto, handleRadioChange }) {

    return (
        <ImageListItem
            key={item.original_filename}
            sx={{ width: 200 }}>
            <CldImage
                height={200}
                width={200}
                crop="thumb"
                src={item.public_id}
                loading="lazy"
                alt={item.original_filename}
            />
            <ImageListItemBar
                title={item.original_filename}
                subtitle={item.image_metadata && item.image_metadata.Description}
                position="below"
                actionIcon={
                    <Radio
                        checked={coverPhoto === item.original_filename}
                        onChange={handleRadioChange}
                        value={item.original_filename}
                        name="uploadRadioButtons"
                        inputProps={{ 'aria-label': item.original_filename }}
                    />
                }
            />
        </ImageListItem>
    )
}
