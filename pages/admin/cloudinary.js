import { useState } from 'react'
import { useSearchParams } from 'next/navigation'

import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import LoadingButton from '@mui/lab/LoadingButton';


export default function Cloudinary({ albums }) {
    const [deletedFolders, setDeletedFolders] = useState([])
    const [deleting, setDeleting] = useState(false)

    const searchParams = useSearchParams()
    const token = searchParams.get('token')

    const deleteTestFolders = () => {
        setDeleting(true);
        fetch(`/api/delete_test_folders?token=${token}`)
            .then((resp) => resp.json())
            .then((data) => { setDeletedFolders(data.deleted); setDeleting(false); })
            .catch(err => { console.log(err); setDeleting(false); })
    }

    return (
        <Container maxWidth="md">
            <Box sx={{ my: 8 }}>
                <LoadingButton 
                    variant='contained'
                    onClick={deleteTestFolders}
                    loading={deleting}>
                    Delete Test Folders
                </LoadingButton>
                {deletedFolders.length > 0 &&
                    <>
                        <Typography variant='h4' mt={3}>Deleted Folders:</Typography>
                        <ul>
                            {deletedFolders.map((f, index) => <li key={index}>{f.name}</li>)}
                        </ul>
                    </>
                }
            </Box>
        </Container>
    )
}
