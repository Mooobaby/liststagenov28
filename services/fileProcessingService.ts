
declare global {
    interface Window {
        JSZip: any;
    }
}

export const processUploadedFiles = async (fileList: FileList): Promise<File[]> => {
    const files = Array.from(fileList);
    const finalImages: File[] = [];

    // Separate Zips from Images
    const zipFiles = files.filter(f => 
        f.type.includes('zip') || 
        f.type.includes('compressed') || 
        f.name.toLowerCase().endsWith('.zip')
    );
    
    const directImages = files.filter(f => f.type.startsWith('image/'));
    finalImages.push(...directImages);

    // Process Zips if allowed
    if (zipFiles.length > 0) {
        if (window.JSZip) {
            const jszip = new window.JSZip();
            for (const zipFile of zipFiles) {
                try {
                    const zip = await jszip.loadAsync(zipFile);
                    const entries = Object.keys(zip.files);
                    
                    for (const filename of entries) {
                        const entry = zip.files[filename];
                        if (entry.dir) continue;
                        if (filename.startsWith('__MACOSX') || filename.startsWith('.')) continue;
                        
                        const lowerName = filename.toLowerCase();
                        if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || 
                            lowerName.endsWith('.png') || lowerName.endsWith('.webp')) {
                            
                            const blob = await entry.async('blob');
                            let mimeType = 'image/jpeg';
                            if (lowerName.endsWith('.png')) mimeType = 'image/png';
                            if (lowerName.endsWith('.webp')) mimeType = 'image/webp';

                            finalImages.push(new File([blob], filename.split('/').pop() || filename, { type: mimeType }));
                        }
                    }
                } catch (err) {
                    console.error("Error unzipping", err);
                }
            }
        } else {
             console.warn("JSZip not available");
        }
    }

    return finalImages;
};
