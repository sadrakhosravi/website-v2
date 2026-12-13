<dialog class="viewer" aria-labelledby="viewer-title">
  <div class="viewer-bar">
    <!-- svelte-ignore a11y_missing_content the project name is filled in when the viewer opens -->
    <h3 id="viewer-title"></h3>
    <!-- svelte-ignore a11y_autofocus -->
    <button class="round dismiss" aria-label="Close project" autofocus>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <path d="m5 5 14 14M5 19 19 5"/>
      </svg>
    </button>
  </div>
  <div class="screenshot"><img alt="" /></div>
  <div class="viewer-footer">
    <p></p>
    <button class="next-project">Next project <svg aria-hidden="true"><use href="#arrow"/></svg></button>
  </div>
</dialog>
