# Project README

## Deployment

To deploy the Chrome extension:

1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (top-right corner).
3. Click **Load unpacked** and select the extension's folder.

---

## Token Management

If you need to regenerate the token:

1. Send a request to the `/token` endpoint.
2. Use the following credentials:
   - **Username:** `admin`
   - **Password:** `admin`

---

## Model Configuration

To change the model:

1. Update the **API key** in the `.env` file.
2. Update the **model name** in the `TransformerService` files at **two locations**.

---

## Database

- Databases are persistent until the software is rebuilt.
- Any rebuild will reset the data.

---

## Security

- JWT authentication using **public/private key pair** is implemented to secure the `/inject` endpoint.

---

## Notes

- Ensure `.env` file contains correct API keys before starting the service.
- Change the models in the TransformerSerivce files at 2 places.
- Keep your JWT private key secure to prevent unauthorized access.
