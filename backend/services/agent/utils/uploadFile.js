import cloudinary from '../config/cloudinary.js';

const uploadFile = async (fileBuffer, publicId, format) => {
  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'MultiverseAI',
          resource_type: 'auto',
          public_id: publicId,
          format,
          overwrite: true,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
          // console.log(result);
        },
      );

      stream.end(fileBuffer);
    });

    // console.log('UPLOAD RESULT', result);

    return {
      url: result.secure_url, // publicId: result.public_id,
    };
  } catch (error) {
    // console.error('Cloudinary Error:', error);
    // console.error('HTTP Code:', error.http_code);
    console.error('Message:', error.message);

    throw error;
  }
};

export default uploadFile;
