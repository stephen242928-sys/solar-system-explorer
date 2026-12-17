/* A classic script, because browsers block ES modules on file:// pages.
   If someone opens the HTML directly, explain what to do instead of failing silently. */
if (location.protocol === 'file:') {
  document.addEventListener('DOMContentLoaded', function () {
    var note = document.createElement('p');
    note.className = 'setup-notice';
    note.setAttribute('role', 'alert');
    note.textContent = 'This site needs a local web server. Open the folder in VS Code and choose “Go Live”, or see README.md for other options.';
    document.body.prepend(note);
  });
}
