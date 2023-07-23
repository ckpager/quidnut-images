import { useEffect, useRef, useState } from 'react'
import Head from 'next/head'
import { CldImage } from 'next-cloudinary';
// import QImage from '/components/QImage';

import { Container, Box, Button, TextField, ImageList, ImageListItem, ImageListItemBar, IconButton } from '@mui/material'
import { LoadingButton } from '@mui/lab';
// import IconButton from '@mui/material/IconButton';
import InfoIcon from '@mui/icons-material/Info';
import path from 'path';

export default function Upload({ albums }) {
    const [images, setImages] = useState([]);
    const addImage = (image) => {
        setImages((prevImages) => [...prevImages, image]);
    }

    // Form fields
    const [album, setAlbum] = useState("")
    const [slug, setSlug] = useState("")
    const [description, setDescription] = useState("")
    const [coverPhoto, setCoverPhoto] = useState("")
    const [jsonUploading, setJSONUploading] = useState(false)

    const cloudinaryRef = useRef();
    const widgetRef = useRef();

    useEffect(() => {
        cloudinaryRef.current = window.cloudinary;
        widgetRef.current = cloudinaryRef.current.createUploadWidget({
            sources: ['local'],
            cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
            uploadPreset: "ml_default",
        }, (error, result) => {
            if (!error && result) {
                if (result.event === "success") {
                    console.log("***Add image", result.info)
                    addImage(result.info);
                }
            }
        })
    }, [])

    const openUploader = (upload_folder) => {
        widgetRef.current.update({ folder: `albums/${upload_folder}` })
        widgetRef.current.open()
    }

    const uploadInfoJSON = (images, album, slug, description, coverPhoto) => {
        var captions = Object.fromEntries(images.map((i) => [i.original_filename.toLowerCase(), (
            i.image_metadata && (
                i.image_metadata["Caption-Abstract"] ||
                i.image_metadata.Description ||
                i.image_metadata.ImageDescription
            )
        ) || ""]))
        var info = {
            'display_name': album,
            'description': description,
            'cover_photo': coverPhoto,
            'captions': captions
        }

        setJSONUploading(true)
        fetch(`/api/ada42d512aff714fcf996b299dc2c516/upload/${slug}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(info),
        })
            .then(() => setJSONUploading(false))
            .catch(err => { console.log(err); setJSONUploading(false) })
    }

    return (
        <Container maxWidth="md">
            <Box sx={{ my: 8 }}>

                <Head>
                    <script src="https://upload-widget.cloudinary.com/global/all.js" type="text/javascript">  
                    </script> 
                </Head>

                <Box mt={3}>
                    <TextField
                        variant='outlined'
                        label="Album display name"
                        id="album-name"
                        helperText="Ex: Burma Feb 23"
                        value={album}
                        onChange={(e) => setAlbum(e.target.value)}
                    />
                </Box>

                <Box mt={3}>
                    <TextField
                        variant='outlined'
                        label="Album folder filename"
                        id="folder-slug"
                        helperText="Ex: 23-02-Burma then 23-02-z-Laos"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    />
                </Box>

                <Box mt={3}>
                    <TextField
                        variant='outlined'
                        label="Cover photo filename"
                        id="cover-photo"
                        helperText="Case insensitive. Ex: fBurma-003.jpg"
                        value={coverPhoto}
                        onChange={(e) => setCoverPhoto(e.target.value.toLowerCase())}
                    />
                </Box>

                <Box mt={3}>
                    <TextField
                        variant='outlined'
                        multiline
                        minRows={3}
                        label="Optional description"
                        id="album-description"
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </Box>


                <Box mt={3}>
                    <Button
                        variant='contained'
                        onClick={() => openUploader(slug)}
                        disabled={album === "" || slug === "" || coverPhoto === ""}
                    >
                        Upload images
                    </Button>
                </Box>


                <Box mt={3}>
                    <LoadingButton
                        variant='contained'
                        onClick={() => uploadInfoJSON(images, album, slug, description, coverPhoto)}
                        disabled={images.length === 0}
                        loading={jsonUploading}
                    >
                        Create info.json
                    </LoadingButton>
                </Box>
            </Box>

            <ImageList sx={{ width: 500, height: 450 }}>
                {images.map((item, index) => (
                    <ImageListItem key={index}>
                        <CldImage
                            height={100}
                            width={100}
                            crop="thumb"
                            src={item.public_id}
                            loading="lazy"
                            alt="alt"
                        />
                        <ImageListItemBar
                            subtitle={item.image_metadata && item.image_metadata.ImageDescription}
                            actionIcon={
                                <IconButton
                                    sx={{ color: 'rgba(255, 255, 255, 0.54)' }}
                                >
                                    <InfoIcon />
                                </IconButton>
                            }
                        />
                    </ImageListItem>
                ))}
            </ImageList>
        </Container>
    )
}
