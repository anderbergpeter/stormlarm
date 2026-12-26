#!/bin/sh
# Sätter ihop allt i src till en enda fil, index.html
cd "$(dirname "$0")" || exit 1
{ cat src/page.html; echo '<script>'; echo '{'; cat src/[1-6]*.js; echo '}'; echo '</script>'; echo '</body>'; echo '</html>'; } > index.html
