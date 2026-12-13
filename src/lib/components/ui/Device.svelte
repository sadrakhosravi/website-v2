<script lang="ts">
  // The laptop or phones that show a project's screenshot, sized by the nearest .device-layer.
  let { computer, phones, showPhones }: { computer?: string; phones?: string; showPhones: boolean } = $props()
</script>

<span class="product">
  <span class="computer" hidden={showPhones}>
    <span class="display">
      <img src={computer} width="1919" height="1079" alt="" />
    </span>
    <span class="base"></span>
  </span>
  <img class="phones" src={phones} alt="" hidden={!showPhones} />
</span>
