# PixelNest Studio
Design: N@S!M UI. Developer: SK NASIM.

## Termux में चलाएँ
    pkg install python unzip
    termux-setup-storage
    cp ~/storage/downloads/pixelnest-flowers.zip ~/
    cd ~ && unzip pixelnest-flowers.zip
    cd pixelnest-flowers
    python -m http.server 8080
Chrome में खोलें: http://127.0.0.1:8080   (बंद करने के लिए Ctrl+C)

## Video
assets/ में wide.mp4 (desktop) और tall.mp4 (phone) loop videos हैं।

## Troubleshooting
- "Address already in use": python -m http.server 8081
- पुराना design दिखे: browser cache clear करें
- zip न मिले: ls ~/storage/downloads
- dependencies और .env की ज़रूरत नहीं है

## ध्यान दें
Contact form visitor का email app खोलता है; server पर कुछ save नहीं होता।

## Pages
index.html, services.html, pricing.html, contact.html
