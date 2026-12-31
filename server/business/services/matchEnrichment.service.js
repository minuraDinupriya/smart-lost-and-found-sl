const { saveItem } = require('../../data-access/repositories/item.repository');
const { identifyItemFromImage } = require('../../data-access/integrations/gemini-identification');

const downloadImageToTemp = async (url) => {
  const os = require('os');
  const path = require('path');
  const fs = require('fs');
  const fetch = require('node-fetch');

  const tempPath = path.join(os.tmpdir(), `temp_img_${Date.now()}.jpg`);
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  fs.writeFileSync(tempPath, Buffer.from(buffer));
  return tempPath;
};

async function enrichItem(savedItem) {
  if (!savedItem.aiIdentified && savedItem.imageUrl) {
    try {
      const tempPath = await downloadImageToTemp(savedItem.imageUrl);
      const aiResult = await identifyItemFromImage(tempPath, 'image.jpg', 'image/jpeg');
      const fs = require('fs');
      fs.unlinkSync(tempPath);

      if (aiResult.success && aiResult.identification) {
        savedItem.aiIdentified = true;
        savedItem.aiIdentification = aiResult.identification;
        savedItem.brand = aiResult.identification.brand || savedItem.brand;
        savedItem.model = aiResult.identification.model || savedItem.model;
        savedItem.color = aiResult.identification.color || savedItem.color;
        // Re-save with enriched tags
        await saveItem(savedItem);
      }
    } catch (err) {
      console.error('Background AI enrichment failed:', err.message);
    }
  }
}

module.exports = { enrichItem };
