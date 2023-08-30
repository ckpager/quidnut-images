import { useRef, useState, useEffect, useReducer } from 'react';
import { v2 as cloudinary } from 'cloudinary'
import { useRouter } from 'next/router'
import Head from 'next/head'

import Link from '/src/Link';
// import QImage from '/components/QImage';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import PhotoAlbum from "react-photo-album";

import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/plugins/captions.css";
import Counter from "yet-another-react-lightbox/plugins/counter";
import "yet-another-react-lightbox/plugins/counter.css";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Slideshow from "yet-another-react-lightbox/plugins/slideshow";
import Zoom from "yet-another-react-lightbox/plugins/zoom";



export default function Album({ info, images }) {
	const router = useRouter();
	
	// URL Fragment is 1-indexed, but the YARL index is 0-indexed
	const fragIdx = parseInt(router.asPath.split('#')[1] || '0');
	const initialIdx = (!isNaN(fragIdx) && fragIdx >= 0 && fragIdx <= images.length) ? fragIdx - 1 : -1;
	const [index, setIndex] = useState(initialIdx);
	const forceUpdate = useReducer()

	const captionsRef = useRef(null);
	const fullscreenRef = useRef(null);
	const slideshowRef = useRef(null);
	const zoomRef = useRef(null);

	//
	// Show the index of the visible slide as a hash in the URL
	// Use "replace" so the URL change doesn't get added to the history.
	//
	useEffect(() => {
		const { asPath } = router
		let [pathRoot, pathHash = ''] = asPath.split('#')
		let options = { shallow: true, scroll: false }
		let newHash = `${index + 1}`;

		if (index == -1) {
			router.replace({ pathname: pathRoot, hash: '' }, undefined, options)
		} else if (newHash != pathHash) {
			router.replace({ pathname: pathRoot, hash: newHash }, undefined, options)
		}
	}, [index])

	//
	// Allow changes in the hash directly in the URL bar
	// Ignore invalid image numbers and just leave the URL alone.
	//
	useEffect(() => {
		const onWindowHashChange = () => {
			const idx = parseInt(window.location.hash.split('#')[1] || '0');

			if (!isNaN(idx) && idx >= 0 && idx <= images.length) {
				setIndex(idx - 1)
			}
		}
		window.addEventListener('hashchange', onWindowHashChange)
		
		return () => {
			window.removeEventListener('hashchange', onWindowHashChange)
		}
	}, [router.asPath, router.events])


	//
	// Generate array of lightbox slides
	//
	const slides = images.map(({ src, width, height, title }) => ({
		src,
		width,
		height,
		description: title
	}));

	return (
		<>
			<Head>
				<title>{`${info.display_name} : Quidnut Photos`}</title>
			</Head>
			<Container maxWidth="lg">
				<Box sx={{ my: 8 }}>
					<Link href="/">← Back</Link>	
					<Typography variant="h4" component="h1" gutterBottom>
						{info.display_name}
					</Typography>
					<Typography>
						{info.description}
					</Typography>
					<PhotoAlbum
						layout="rows"
						photos={images}
						spacing={5}
						onClick={({ index }) => setIndex(index)}
					/>
					<Lightbox
						controller={{ closeOnPullDown: true }}
						plugins={[Captions, Counter, Fullscreen, Zoom, Slideshow]}
						captions={{ descriptionTextAlign: "start", ref: captionsRef, showToggle: true }}
						slides={slides}
						open={index >= 0}
						carousel={{ finite: true, padding: "5px" }}
						index={index}
						close={() => setIndex(-1)}
						slideshow={{ ref: slideshowRef }}
						zoom={{ ref: zoomRef }}

						on={{
							click: () => {
								(slideshowRef.current?.playing
									? slideshowRef.current?.pause
									: slideshowRef.current?.play)?.();
								zoomRef.current?.zoomIn()
							},
							view: ({ index }) => setIndex(index)
						}}
					/>
				</Box>
			</Container>
		</>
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
	// 1a. Fetch all images
	let fetchedImages = await cloudinary.search
		.expression(`type=upload AND folder=albums/${params.slug.toLowerCase()} AND resource_type=image`)
		.sort_by('filename', 'asc')
		.max_results(500)
		.execute()
		.then(resp => resp.resources)

	// console.log(`images fetched: ${fetchedImages.length}`);
	

	// 2. Fetch info.json
	const expr = `public_id=albums/${params.slug.toLowerCase()}/info.json`
	console.log(expr)
	let info_url = await cloudinary.search
		.expression(expr)
		.max_results(1)
		.execute()
		.then(resp => resp.resources[0].secure_url)  

	// console.log(`JSON ${info_url}`)

	let info = await fetch(info_url).then(resp => resp.json())

	// 3. Create photo gallery array with srcSet for responsive URLs
	const breakpoints = [96, 192, 320, 480, 640, 800, 1200, 1600];

	const cloudinaryLink = (public_id, width, height) => 
		cloudinary.url(public_id, { height: height, width: width, crop: "fill" })

	const images = fetchedImages.map((img) => {
		const maxWidth = 2200;
		const primary_height = Math.round((img.height / img.width) * maxWidth);

		return {
			src: cloudinaryLink(img.public_id, maxWidth, primary_height),
			width: img.width,
			height: img.height,
			title: (info.captions && info.captions[img.filename.toLowerCase()]) ?? "",
			srcSet: breakpoints.map((breakpoint) => {
				const height = Math.round((img.height / img.width) * breakpoint);
				const dict = {
					src: cloudinaryLink(img.public_id, breakpoint, height),
					width: breakpoint,
					height,
				}
				return dict
			}),
		}
	});
	// console.log("Processed images:", JSON.stringify(images, undefined, 4));

	return {
		props: {
			info: info,
			images: images
		}
	}
}
