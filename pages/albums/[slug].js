import * as React from 'react';
import { v2 as cloudinary } from 'cloudinary'

import Link from '/src/Link';
// import QImageThumb from '/components/QImageThumb';
import QImage from '/components/QImage';

import {
	Box,
	Container,
	Typography
} from "@mui/material";

import LightGallery from 'lightgallery/react';
import { Gallery } from "react-grid-gallery";

// import styles
import 'lightgallery/scss/lightgallery.scss';
import 'lightgallery/scss/lg-zoom.scss';
import 'lightgallery/css/lg-thumbnail.css';
import "lightgallery/css/lg-autoplay.css";
import "lightgallery/css/lg-fullscreen.css";

// import plugins if you need
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';
import lgAutoplay from 'lightgallery/plugins/autoplay';
import lgFullscreen from 'lightgallery/plugins/fullscreen';


import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";

export default function Album({ slug, info, images }) {
	const [index, setIndex] = React.useState(-1);
	const captionsRef = React.useRef(null);

	const onInit = () => {
		console.log('lightGallery has been initialized');
	};

	console.log("info is:", info)
	console.log("images is:", images)
	var items = []
	for (let image of images) {
		items.push(<QImage info={image} />)
	}
	// const imageList = images.map(({ width, height, secure_url }) => { return { src: secure_url, width, height } })
	// console.log("*****", QImage, imageList)

	const slides = images.map(({ secure_url, width, height }) => ({
		src: secure_url,
		width,
		height,
		description: "Here's the caption"
	}));
	console.log("*****", slides)

	const handleClick = (index, item) => setIndex(index);

	return (
		<Container maxWidth="md">
			<Box sx={{ my: 8 }}>
				<Link href="/">← Back</Link>	
				<Typography variant="h4" component="h1" gutterBottom>
					{info.display_name}
				</Typography>
				<Typography>
					{info.description}
				</Typography>
				<Gallery images={images} thumbnailImageComponent={QImage} enableImageSelection={false} onClick={handleClick} />
				{/*				<LightGallery
					onInit={onInit}
					plugins={[lgThumbnail, lgZoom, lgAutoplay, lgFullscreen]}
					alignThumbnails="middle"
					speed={500}
					mode={'lg-fade'}
					slideShowInterval={3000}
					hideControlOnEnd={'true'}
					loop={'false'}
					selectWithin="#ReactGridGallery"
					selector=".image-link"
				// selector="a"
				// selector=".ReactGridGallery_title-viewport"
				/>
*/}				{/*</LightGallery>*/}
				<Lightbox
					plugins={[Captions]}
					captions={{ ref: captionsRef, descriptionTextAlign: 'center' }}
					slides={slides}
					open={index >= 0}
					index={index}
					close={() => setIndex(-1)}
				/>
			</Box>
		</Container>
	);
}

export async function getStaticPaths() {
	cloudinary.config({
		cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
		api_key: process.env.CLOUDINARY_KEY,
		api_secret: process.env.CLOUDINARY_SECRET,
		secure: true
	})

	let folders = await cloudinary.api.sub_folders('albums').then(resp => resp.folders)

	const paths = folders.map(folder => { return { params: { slug: folder.name } } })
	console.log(paths)
	
	return {
		paths: paths,
		fallback: false // Other routes should 404
	}
}

export async function getStaticProps({ params }) {
	// 1. Fetch all images
	let images = await cloudinary.api.resources({
		type: 'upload',
		resource_type: 'image',
		prefix: `albums/${params.slug}`,
		max_results: 500
	}).then(resp => resp.resources)
	console.log("images fetched");

	// 2. Fetch info.json
	let info_url = await cloudinary.api.resources({
		type: 'upload',
		resource_type: 'raw',
		prefix: `albums/${params.slug}`,
		max_results: 1
	}).then(resp => resp.resources[0].secure_url)
	console.log(`JSON ${info_url}`)

	let info = await fetch(info_url).then(resp => resp.json())

	return {
		props: {
			slug: params.slug,
			info: info,
			images: images
		}
	}
}
