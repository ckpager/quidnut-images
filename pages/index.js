import * as React from 'react';
import cloudinary from '/src/cloudinary'
import Head from 'next/head'
import getAlbums from '/src/albumData'

import Link from '/src/Link';
import { normalizedCompare } from 'src/utils';
import useBreakpoint from 'src/useBreakpoint';

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import ImageList from "@mui/material/ImageList";
import ImageListItem from "@mui/material/ImageListItem";
import ImageListItemBar from "@mui/material/ImageListItemBar";
import Typography from "@mui/material/Typography";

export default function Index({ albums }) {
    const items = albums.map(a => <li key={`${a.slug}`}><Link href={`/albums/${a.slug}`}>{a.display_name}</Link></li>)
    const breakpoint = useBreakpoint();
    const cols = {
        xs: 1,
        sm: 2,
        md: 3,
        lg: 4,
        xl: 5,
    }[breakpoint];

    return (
        <>
            <Head>
                <title>Quidnut Photos</title>
            </Head>
            <Container maxWidth="lg">
                <Box sx={{ my: 5 }}>
                    <Typography variant="h4" component="h1" gutterBottom>
                        Chet Is Going Places
                    </Typography>
                    <ImageList cols={cols}>
                        {albums.map((album, index) => (
                            <ImageListItem key={index}>
                                <Link href={`${album.slug}`} sx={{ textDecoration: "none", lineHeight: '12px', mb: '18px' }}>
                                    <img src={album.cover_photo_url} alt={album.display_name} loading="lazy" />
                                    <ImageListItemBar
                                        title={album.display_name}
                                        position='below' />
                                </Link>
                            </ImageListItem>
                        ))}
                    </ImageList>
                </Box>
            </Container>
            <div style={{ display: "none" }}>
                version 2
            </div>

        </>
    );
}

export async function getStaticProps({ params }) {
    console.log("*** [slug] getStaticProps: ")

  
    const albums = await getAlbums()
    console.log("### albums:", albums)
    var albumsProp = []

    for (const [slug, album] of Object.entries(albums)) {
        const info = album.info

        if (!('is_public_album' in info) || info.is_public_album) {
            let photo_public_id = `${album.folder}/${info.cover_photo}`
            albumsProp.push({
                "display_name": info.display_name,
                "slug": slug,
                "cover_photo_url": cloudinary.url(photo_public_id, { aspect_ratio: 4 / 3, width: 248, crop: "fill" })
            })
        }
    }

    albumsProp.sort((a, b) => normalizedCompare(a.slug, b.slug)).reverse()

    return {
        props: {
            albums: albumsProp
        }
    }
}
