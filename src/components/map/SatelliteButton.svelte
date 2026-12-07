<script>
  import { getSource } from '../../sources.js'
  import Dispatcher from '../../dispatcher.js'

  const source = getSource()
  let { style, styleChange, mapLabels, setMapLabels, map } = $props()

  let visible = $state(false)
  let geometryvisible = $state(false)
  let heatmapvisible = $state(false)
  let labelsChecked = $state(mapLabels)
  $effect(() => {
    setMapLabels(labelsChecked)
  })

  let heatmapYear = $state('2023')
  Dispatcher.bind('load-blocks', (_regionName, _direction, segment) => {
    if (segment.startsWith('2018-')) {
      heatmapYear = '2018'
    } else {
      heatmapYear = '2023'
    }
  })

  const searchParams = new URLSearchParams(window.location.search)
  const aklHeatmapVisible = searchParams.get('network') === 'true'

  function changeView(geometry, network) {
    if (geometry === '') {
      searchParams.delete('mode')
    } else if (geometry) {
      searchParams.set('mode', geometry)
    }
    if (network) {
      searchParams.set('network', 'true')
    } else {
      searchParams.delete('network')
    }
    window.location.replace('/?' + searchParams.toString())
  }

  function toggleVisible() {
    visible = !visible
    if (visible) {
      geometryvisible = false
      heatmapvisible = false
    }
  }

  function toggleGeometryVisible() {
    geometryvisible = !geometryvisible
    if (geometryvisible) {
      visible = false
      heatmapvisible = false
    }
  }

  function toggleHeatmapVisible() {
    heatmapvisible = !heatmapvisible
    if (heatmapvisible) {
      visible = false
      geometryvisible = false
    }
  }

  function setYear(e) {
    const newSegment = e.currentTarget.value
    let oldSegment = '2018'
    if (newSegment === '2018') {
      oldSegment = '2023'
    }

    Dispatcher.setSegment(Dispatcher.dataSegment.split(oldSegment + '-').join(newSegment + '-'))
  }

  const handleClick = (newStyle) => () => {
    visible = false
    styleChange(newStyle)
  }

  const label = $derived(style === 'satellite' ? 'Street Map' : 'Satellite Map')

  const triggerShortcut = (e) => {
    if (e.target.tagName !== 'INPUT' && e.key === 'l') {
      checked = !checked
    }
  }

  const useSa1 = window.location.search.includes('mode=sa1')
  const useSa3 = window.location.search.includes('mode=sa3')
  const useTa = window.location.search.includes('mode=ta')
  const triggerSwitchMode = () => {
    if (useSa3) {
      window.location.replace('/')
    } else {
      window.location.replace('/?mode=sa3')
    }
  }

  const toggleHeatmap = (layer) => (e) => {
    const newValue = e.currentTarget.checked ? 1 : 0
    map.setPaintProperty(`network-${layer}-lines`, 'line-opacity', newValue)
    map.setPaintProperty(`network2-${layer}-lines`, 'line-opacity', newValue)
  }
</script>

<svelte:window onkeydown={triggerShortcut} />

{#if source.brandingClass === 'statsnz'}
  <button
    class="mode"
    class:sa3={useSa3}
    onclick={triggerSwitchMode}
    title={useSa3 ? 'Switch to SA2' : 'Switch to SA3'}
    aria-label={useSa3 ? 'Switch to SA2' : 'Switch to SA3'}
  >
    {useSa3 ? 'SA3' : 'SA2'}
  </button>
{:else if source.brandingClass === 'aucklandcouncil'}
  <button
    class="mode"
    class:sa3={useSa3}
    onclick={toggleGeometryVisible}
    title="Switch Geometry"
    aria-label="Switch Geometry"
  >
    {useSa3 ? 'SA3' : useSa1 ? 'SA1' : useTa ? 'LB' : 'SA2'}
  </button>
  <div class="options geometry" class:visible={geometryvisible}>
    <h4>Map Geometry</h4>
    <button onclick={() => changeView('sa1')}>SA1</button>
    <button onclick={() => changeView('')}>SA2</button>
    <button onclick={() => changeView('sa3')}>SA3</button>
    <button onclick={() => changeView('ta')}>Local Board</button>
  </div>
  <button
    class="heatmap"
    onclick={toggleHeatmapVisible}
    title="Switch Geometry"
    aria-label="Switch Geometry"
  >
    NET
  </button>
  <div class="options heatmap" class:visible={heatmapvisible}>
    <h4>Network</h4>
    <label>
      <input
        type="checkbox"
        checked={aklHeatmapVisible}
        onchange={() => changeView(undefined, !aklHeatmapVisible)}
      />
      Show Heatmap
    </label>
    {#if aklHeatmapVisible}
      <div class="heatmap-options">
        <label>
          <input
            type="checkbox"
            defaultchecked={aklHeatmapVisible}
            onchange={toggleHeatmap('bike')}
          />
          Cycling<div class="color" style="background: #95C11F;"></div>
        </label>
        <label>
          <input
            type="checkbox"
            defaultchecked={aklHeatmapVisible}
            onchange={toggleHeatmap('pt')}
          />
          Public Transport<div class="color" style="background: #0073BD;"></div>
        </label>
        <label>
          <input
            type="checkbox"
            defaultchecked={aklHeatmapVisible}
            onchange={toggleHeatmap('car')}
          />
          Drive<div class="color" style="background: light-dark(#001930, #773581);"></div>
        </label>
      </div>
      <h5>Year</h5>
      <label>
        <input
          bind:group={heatmapYear}
          type="radio"
          value="2023"
          onchange={setYear}
        />
        2023
      </label>
      <label>
        <input
          bind:group={heatmapYear}
          type="radio"
          value="2018"
          onchange={setYear}
        />
        2018
      </label>
      <h5>Areas</h5>
      <label>
        <input
          type="checkbox"
          onchange={(e) => {
            const newValue = e.currentTarget.checked ? 'none' : 'visible'
            map.setLayoutProperty('sa2-lines', 'visibility', newValue)
            map.setLayoutProperty('sa2-fill', 'visibility', newValue)
            map.setLayoutProperty('points', 'visibility', newValue)
          }}
        />
        Hide Areas
      </label>
    {/if}
  </div>
{/if}
<button class="style" onclick={toggleVisible} title={label} aria-label={label}>
</button>
<div class="options" class:visible>
  <h4>Map Style</h4>
  <button onclick={handleClick('light')}>Light</button>
  <button onclick={handleClick('dark')}>Dark</button>
  <button onclick={handleClick('satellite')}>Satellite</button>
  {#if mapLabels !== undefined}
    <label>
      <input type="checkbox" bind:checked={labelsChecked} />
      Area Labels
    </label>
  {/if}
</div>

<style>
  button.style,
  button.mode,
  button.heatmap {
    margin: 0;
    background-color: #fff;
    background-repeat: no-repeat;
    background-position: 50%;
    background-size: 22px;
    border: 0;
    color: #fff;
    font-family: 'Fira Sans', sans-serif;
    font-size: 1rem;
    border-radius: 5px;
    font-weight: 700;
    position: absolute;
    bottom: 105px;
    left: 10px;
    padding-left: 15px;
    padding-right: 14px;
    padding-top: 14px;
    padding-bottom: 15px;
    cursor: pointer;
    background-image: url(/static/icons/map.svg);
    box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.1);
  }
  button.mode {
    bottom: 142px;
    background-image: none;
    color: #333;
    font-size: 13px;
    padding: 0;
    width: 29px;
    height: 29px;
  }
  button.heatmap {
    padding: 0;
    bottom: 180px;
    background-image: none;
    color: #333;
    font-size: 13px;
    padding: 0;
    width: 29px;
    height: 29px;
  }
  button:hover {
    background-color: #ddd;
  }
  button:active {
    background-color: #ccc;
  }
  h4 {
    margin: 0.75rem 0.75rem 0.25rem;
    font-size: 0.9rem;
  }
  h5 {
    margin: 0.325rem 0.75rem 0.25rem;
    font-size: 0.8rem;
  }
  .options {
    position: absolute;
    bottom: 142px;
    left: 10px;
    flex-direction: column;
    background: var(--surface-bg);
    border-radius: 5px;
    box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.1);
    display: none;
    z-index: 5;
  }
  .options.geometry {
    bottom: 180px;
  }
  .options.heatmap {
    bottom: 218px;
  }
  .options.visible {
    display: flex;
  }
  .options button {
    text-align: left;
    border: 0;
    padding: 0.5rem 0.75rem;
    background: transparent;
    cursor: pointer;
  }
  .options button:hover,
  .options label:hover {
    color: var(--surface-text-interactive);
  }
  label {
    cursor: pointer;
    padding: 0.25rem 1rem 0.75rem 0.5rem;
    font-size: 13.3333px;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
  .color {
    width: 16px;
    height: 16px;
    background: #0f0;
    margin-left: 3px;
    border-radius: 3px;
  }
  .heatmap-options {
    margin-left: 0.5rem;
  }
</style>
