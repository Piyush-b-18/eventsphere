const cloudinary = require('../config/cloudinary');

// Sends an image (from memory) to Cloudinary and returns its public link
const uploadPoster = (file) =>
  new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      const err = new Error('Poster upload is not set up yet (Cloudinary keys missing in .env)');
      err.statusCode = 503;
      return reject(err);
    }

    const stream = cloudinary.uploader.upload_stream(
      { folder: 'eventsphere/posters' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(file.buffer);
  });

module.exports = { uploadPoster };