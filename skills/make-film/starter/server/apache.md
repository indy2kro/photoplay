## Apache
`npm run online` can copy the files, also to web hosting: `docs/online.md`. By hand: copy them to the folder of the website that belongs to `{{BASE}}`, on your own server for example `{{UP}}`.

The build puts a file `.htaccess` into the folder. It sets the file types, keeps search engines away and lets browsers keep pictures. **Its name starts with a dot, so many programs hide it**: switch on "show hidden files" in the FTP program, or it stays behind.

Nothing else is needed on shared hosting. On your own server the site needs `AllowOverride All` (or at least `FileInfo`), and the modules `headers`, `mime`, `deflate`:

```apache
<VirtualHost *:80>
    ServerName {{HOST}}
    DocumentRoot {{ROOT}}
    <Directory {{UP}}>
        Options -Indexes
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

Then `sudo a2enmod headers deflate && sudo apachectl configtest && sudo systemctl reload apache2`. Link previews in chats need https, for example with `sudo certbot --apache -d {{HOST}}`.
