import * as React from 'react';
import { v2 as cloudinary } from 'cloudinary'
import Head from 'next/head'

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
    </>
  );
}

export async function getStaticProps({ params }) {
  // Maybe needed, maybe not?
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_KEY,
    api_secret: process.env.CLOUDINARY_SECRET,
    secure: true
  })

  var albums = []
  let folders = await cloudinary.api.sub_folders('albums').then(resp => resp.folders)
  console.log("Building index for :", folders)

  for (const folder of folders) {
    // Fetch info.json
    const expr = `public_id=${folder.path}/info.json`
    let info_url = await cloudinary.search
      .expression(expr)
      .max_results(1)
      .execute()
      .then(resp => {
        if (resp.resources.length) {
          return resp.resources[0].secure_url
        } else {
          console.log(`ERROR: Can't find folder ${folder.path}. Skipping.`)
          return null
        }
      }
      )

    if (info_url) {
      let info = await fetch(info_url).then(resp => resp.json())

      if (!('is_public_album' in info) || info.is_public_album) {
        let photo_public_id = `${folder.path}/${info.cover_photo}`
        albums.push({
          "display_name": info.display_name,
          "slug": folder.name,
          "cover_photo_url": cloudinary.url(photo_public_id, { aspect_ratio: 4 / 3, width: 248, crop: "fill" })
        })
      }
    }
  }

  albums.sort((a, b) => normalizedCompare(a.slug, b.slug)).reverse()

  return {
    props: {
      albums: albums
    }
  }
}
