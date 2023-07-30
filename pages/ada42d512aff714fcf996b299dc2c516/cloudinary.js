import { useState } from 'react'

import { Container, Box, Button, Typography } from '@mui/material'


export default function Cloudinary({ albums }) {
    const [deletedFolders, setDeletedFolders] = useState([])

    const deleteTestFolders = () => {
        fetch(`/api/ada42d512aff714fcf996b299dc2c516/delete_test_folders`)
            .then((resp) => resp.json())
            .then((data) => setDeletedFolders(data.deleted))
            .catch(err => { console.log(err) })
    }

    return (
        <Container maxWidth="md">
            <Box sx={{ my: 8 }}>
                <Button 
                    variant='contained'
                    onClick={deleteTestFolders}>
                    Delete Test Folders
                </Button>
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
