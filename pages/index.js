import * as React from 'react';
import { v2 as cloudinary } from 'cloudinary'

import Link from '/src/Link';

import {
  Box,
  Container,
  Typography
} from "@mui/material";

export default function Index({ albums }) {
  const items = albums.map(a => <li key={`${a.name}`}><Link href={`/${a.path}`}>{a.name}</Link></li>)

  return (
    <Container maxWidth="sm">
      <Box sx={{ my: 8 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Chet Is Going Places
        </Typography>
        <ul>
          {items}
        </ul>
      </Box>
    </Container>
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

  let albums = await cloudinary.api.sub_folders('albums').then(resp => resp.folders)

  return {
    props: {
      albums: albums
    }
  }
}
