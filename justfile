build-all: build-thumbs build-json

build-json:
    echo "Make the json file here"

build-thumbs $GALLERIES_PATH="public/galleries":
    #!/bin/bash
    if ! [ -x "$(command -v mogrify)" ]; then
        echo 'Error: ImageMagick is not installed. Find it at https://imagemagick.org/script/download.php' >&2
        exit 1
    fi

    for GALLERY_PATH in ${GALLERIES_PATH}/*
    do
        for IMG_PATH in ${GALLERY_PATH}/*.jpg
        do
            echo "Creating thumbnail for ${IMG_PATH}"
            mogrify -format jpg -path "${GALLERY_PATH}/thumbs" -thumbnail 250x250 "${IMG_PATH}"
        done
    done
