## nginx
Copy the files to `{{UP}}` on the server, by hand or with `npm run online` (`docs/online.md`). nginx does not read settings from the website folder, so this goes into its own configuration, for example `/etc/nginx/sites-available/{{HOST}}`:

```nginx
{{NGINX}}
```

If the server already has a configuration for {{HOST}}, put only the two `location` blocks into it, and check that its `root` fits.

Then `sudo nginx -t && sudo systemctl reload nginx`. Link previews in chats need https, for example with `sudo certbot --nginx -d {{HOST}}`.
