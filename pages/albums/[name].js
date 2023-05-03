export default function Album({name}) {
	return(
		<h1>{name}</h1>)
}

export async function getStaticPaths(){
	const albums = ["valencia", "toronto"]

	let paths= albums.map((val) => ({
		params: {
			name: val
		}
	}))
	
	return {
		paths:paths,
		fallback: false
	}
}

export async function getStaticProps({ params }) {
	return {
		props: {
			name: params.name
		}
	}
}
