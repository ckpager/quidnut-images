import { useEffect, useRef, useState } from 'react'
import Head from 'next/head'
import { useSearchParams } from 'next/navigation'
import path from 'path'

import UploadThumb from '/components/UploadThumb';
import { normalizedCompare } from 'src/utils';

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Container from "@mui/material/Container";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import Grid from "@mui/material/Grid";
import ImageList from "@mui/material/ImageList";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import LoadingButton from '@mui/lab/LoadingButton';

import SearchIcon from '@mui/icons-material/Search';

import { CldUploadWidget } from 'next-cloudinary';

export default function Upload({ albums }) {
    const searchParams = useSearchParams()
    const token = searchParams.get('token')

    const extractCaption = (meta) => {
        if (!meta) return "";
        const keys = [
            "Caption-Abstract",
            "Description",
            "ImageDescription",
            "Headline",
            "ObjectName",
            "UserComment",
        ];
        for (const key of keys) {
            const val = typeof meta[key] === "string" ? meta[key].trim() : "";
            if (val) return val;
        }
        return "";
    };

    const [images, setImages] = useState([]);
    const addImage = (image) => {
        const public_id_base = path.basename(image.public_id)
        const extractedCaption = extractCaption(image.image_metadata || image.media_metadata)
        setImages((orig) => {
            const existingIdx = orig.findIndex((i) => i.public_id === image.public_id)
            const existing = existingIdx >= 0 ? orig[existingIdx] : null
            const item = {
                name: public_id_base,
                sortable_name: public_id_base.toLowerCase(),
                public_id: image.public_id,
                secure_url: image.secure_url || (existing && existing.secure_url) || "",
                caption: extractedCaption || (existing && existing.caption) || ""
            }

            const next = existingIdx >= 0
                ? orig.map((i, idx) => (idx === existingIdx ? item : i))
                : [...orig, item]

            return next.sort((a, b) =>
                normalizedCompare(a.sortable_name, b.sortable_name))
        })
    }

    // Form fields
    const [album, setAlbum] = useState("")
    const [slug, setSlug] = useState("")
    const [description, setDescription] = useState("")
    const [jsonUploading, setJSONUploading] = useState(false);
    const [uploadButtonClicked, setUploadButtonClicked] = useState(false);
    const [uploadStatus, setUploadStatus] = useState("");
    const [coverPhoto, setCoverPhoto] = useState("");
    const [isPublicAlbum, setIsPublicAlbum] = useState(true);
    const [searchFilter, setSearchFilter] = useState("");

    const uploadInfoJSON = (images, album, slug, description, coverPhoto) => {
        var captions = Object.fromEntries(images.map((i) => [i.sortable_name, i.caption]))
        var imageSources = Object.fromEntries(
            images.map((i) => [i.sortable_name, { public_id: i.public_id, secure_url: i.secure_url || "" }])
        )
        var info = {
            'display_name': album,
            'description': description,
            'cover_photo': coverPhoto,
            'captions': captions,
            'is_public_album': isPublicAlbum,
            '_image_sources': imageSources
        }

        setJSONUploading(true)
        setUploadButtonClicked(true)

        fetch(`/api/upload/${slug}?token=${token}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(info),
        })
            .then((resp) => {
                setJSONUploading(false);

                if (!resp.ok) {
                    console.log("Upload failed:", resp);
                    setUploadStatus("Upload failed, see console")
                }
                else if (resp.status == 200) {
                    setUploadStatus("Info.json uploaded")
                } else if (resp.status == 202) {
                    setUploadStatus("Site deploy started")
                }
            })
            .catch(err => {
                setJSONUploading(false);
                console.log("Upload failed:", err);
                setUploadStatus("Upload failed, see console")
            })
    }

    const imageMatches = (image, query) => 
        image.sortable_name.includes(searchFilter) ||
        image.caption.toLowerCase().includes(searchFilter)

    return (
        <Container maxWidth="md">
            <Head>
                <title>Upload: {(process.env.NEXT_PUBLIC_SITE_NAME || "Quidnut Photos")}</title>
            </Head>

            <Box sx={{ my: 8 }}>
                <Grid container spacing={{ xs: 2, md: 3 }} columns={{ xs: 4, sm: 8, md: 12 }}>
                    <Grid item xs={4} sm={4} md={4}>
                        <TextField
                            variant='outlined'
                            label="Album display name"
                            id="album-name"
                            helperText="Ex: Burma Feb 23"
                            value={album}
                            onChange={(e) => setAlbum(e.target.value)}
                            fullWidth
                        />
                    </Grid>

                    <Grid item xs={4} sm={4} md={4}>
                        <TextField
                            variant='outlined'
                            label="Album folder filename"
                            id="folder-slug"
                            helperText="Ex: 23-02-burma then 23-02-z-laos"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value.toLowerCase())}
                            fullWidth
                        />
                    </Grid>

                    <Grid item xs={4} sm={4} md={4}>
                        <TextField
                            variant='outlined'
                            multiline
                            minRows={2}
                            label="Optional description"
                            id="album-description"
                            value={description} 
                            onChange={(e) => setDescription(e.target.value)}
                            fullWidth
                        />
                    </Grid>

                    <Grid item xs={4} sm={4} md={4}>
                        <FormGroup>
                            <FormControlLabel
                                control={<Checkbox checked={isPublicAlbum} />}
                                onChange={(event) => setIsPublicAlbum(event.target.checked)}
                                label="Show on index page"
                            />
                        </FormGroup>
                    </Grid>

                </Grid>
                <CldUploadWidget
                    uploadPreset="ml_default"
                    options={{
                        sources: ['local']
                    }}
                    onOpen={(widget) => widget.update({ folder: `albums/${slug}` })}
                    onUpload={(result, widget) => {
                        if (result.event === "success") {
                            console.log("***Add image", result.info)
                            addImage(result.info);
                        }
                    }}
                >
                    {({ open }) => {
                        function handleOnClick(e) {
                            e.preventDefault();
                            open();
                        }
                        return (
                            <Button
                                variant='contained'
                                onClick={handleOnClick}
                                disabled={album === "" || slug === ""}
                            >
                                Upload images
                            </Button>
                        );
                    }}
                </CldUploadWidget>

            </Box>

            <Typography variant='h4'>Choose cover image:</Typography>
            <Box mt={3}>
                <LoadingButton
                    variant='contained'
                    onClick={() => uploadInfoJSON(images, album, slug, description, coverPhoto)}
                    disabled={images.length === 0 || !coverPhoto || coverPhoto.length === 0 || uploadButtonClicked}
                    loading={jsonUploading}
                >
                    Create info.json
                </LoadingButton>
                <Typography variant="body" sx={{ ml: "1rem" }}>{uploadStatus}</Typography>
                <TextField
                    variant='standard'
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchIcon />
                            </InputAdornment>
                        )
                    }}
                    sx={{
                        float: "right",
                        width: "10rem"
                    }}
                    disabled={images.length === 0}
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value.toLowerCase())}
                    placeholder='Name or caption'
                />
            </Box>

            <ImageList cols={4} rowHeight={240} sx={{ width: '100%', height: 450 }}>
                {images.filter((item) => imageMatches(item, searchFilter))
                    .map((item, index) =>
                        <UploadThumb
                            item={item}
                            key={index}
                            coverPhoto={coverPhoto}
                            setCoverPhoto={setCoverPhoto}
                        />)}
            </ImageList>
        </Container>
    )
}
