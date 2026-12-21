<script>
  import expand from '/static/expand.svg'
  import ason from '/static/css/ason.avif?url'
  import Dispatcher from '../../dispatcher.js'
  import { getSource } from '../../sources.js'
  import ModeToggle from './ModeToggle.svelte'
  import MultiRangeSlider from './MultiRangeSlider.svelte'

  let { title, populationLabel, populationLink, populationCount, mapData, arrivals, departures } = $props()

  const source = getSource()

  let isControlsHidden = $state(false)

  const triggerClose = () => {
    Dispatcher.setRegions([])
  }
  const triggerSegment = (segment) => () => {
    const newSegment = segment.toLowerCase()
    if (source.detailsSecondaryControls != null) {
      const secondary = Dispatcher.dataSegment.split('-')[0]
      setSegmentWithMode([secondary, newSegment].join('-'), selection)
    } else {
      setSegmentWithMode(newSegment, selection)
    }
    // ason specific
    if (newSegment === 'tz') {
      isControlsHidden = true
    } else {
      isControlsHidden = false
    }
  }
  const triggerSecondarySegment = (segment) => () => {
    if (Object.keys(Dispatcher.concordance).length > 0) {
      // more ason specific stuff
      if (source.brandingClass === 'ason') {
        Dispatcher.currentRegion = Array.from(
          new Set(
            Dispatcher.currentRegion
              .map(
                (i) =>
                  Dispatcher.concordance[i][`${segment}-sa2`] ||
                  Dispatcher.concordance[i][`${segment}-dzn`]
              )
              .flat()
          )
        )
      } else {
        Dispatcher.currentRegion = Array.from(
          new Set(
            Dispatcher.currentRegion
              .map((i) => Dispatcher.concordance[i][`${segment}-sa2`])
              .flat()
          )
        )
      }
    }
    const newSegment = segment.toLowerCase()
    const primary = Dispatcher.dataSegment.split('-')[1]
    setSegmentWithMode([newSegment, primary].join('-'), selection)
  }
  let currentSegment = $state(source.segments[0])
  const loadBlocks = () => {
    currentSegment = Dispatcher.dataSegment
  }
  Dispatcher.bind('load-blocks', loadBlocks)

  let selection = $state([])
  const setSegmentWithMode = (segment, selectedModes) => {
    if (source.brandingClass === 'aucklandcouncil') {
      // todo: need to handle modes better
      return
    }

    let finalSegment = segment.split('-').slice(0, 2).join('-')
    if (selectedModes.length > 0) {
      finalSegment = selectedModes.map((i) => `${finalSegment}-${i}`).join('|')
    }
    Dispatcher.setSegment(finalSegment)
  }
  $effect(() => {
    setSegmentWithMode(Dispatcher.dataSegment, selection)
  })

  const triggerShortcut = (e) => {
    if (e.target.tagName !== 'INPUT') {
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const index = parseInt(e.key) - 1
        triggerSecondarySegment(source.detailsSecondaryControls[index])(e)
      } else if (e.key === 'w') {
        triggerSegment(source.detailsControls[0])(e)
      } else if (e.key === 'e') {
        triggerSegment(source.detailsControls[1])(e)
      } else if (
        e.key === 'Escape' &&
        document.activeElement === document.body
      ) {
        triggerClose()
      } else if (e.key === 'Escape') {
        e.target.blur()
      }
    }
  }

  const triggerExport = async () => {
    const featureCollection = await mapData
    const mapper = (acc, cur) => {
      const key = cur.key.replace(/^Zone /, '')
      acc[key] = cur.value
      return acc
    }
    const arrivalsMap = arrivals.reduce(mapper, {})
    const departuresMap = departures.reduce(mapper, {})
    const featureExport = featureCollection.features.flatMap(i => {
      const newProps = {
        name: i.properties.name,
        selected: Dispatcher.currentRegion.includes(i.properties.name),
        arrivals: arrivalsMap[i.properties.name] || 0,
        departures: departuresMap[i.properties.name] || 0,
      }
      if (newProps.arrivals + newProps.departures === 0) {
        return []
      }
      return {...i, properties: newProps }
    })

    const blob = new Blob([JSON.stringify({type: 'FeatureCollection', features: featureExport})], { type: "application/geo+json;charset=utf-8" })
    const url  = URL.createObjectURL(blob)

    const a = document.createElement("a");
    a.href = url
    a.download = `${title}.geojson`
    document.body.appendChild(a)
    a.click()
    a.remove()

    setTimeout(() => URL.revokeObjectURL(url), 30_000)
  }

  // build a set of what the current segments are
  let segmentSet = [
    new Set(), // year
    new Set(), // shape
    new Set(), // start_activity_type
    new Set(), // end_activity_type
    new Set(), // mode
    new Set(), // time
  ]
  // need to fill up the set for the first time...
  currentSegment
    .split('|')
    .forEach((i) => i.split('-').forEach((j, k) => segmentSet[k].add(j)))

  const triggerAucklandSegment =
    (index, name, isRadio = false) =>
    () => {
      if (isRadio) {
        segmentSet[index] = new Set()
      }

      if (Array.isArray(name)) {
        segmentSet[index] = new Set(name)
      } else {
        // toggle the segment
        if (segmentSet[index].has(name)) {
          segmentSet[index].delete(name)
        } else {
          segmentSet[index].add(name)
        }
      }

      // rebuild the segments
      const newSegments = segmentSet
        .reduce(
          (acc, cur) =>
            acc.flatMap((prefix) =>
              Array.from(cur).map((item) => [...prefix, item])
            ),
          [[]]
        )
        .map((combo) => combo.join('-'))

      if (newSegments.length === 0) {
        return
      }

      Dispatcher.setSegment(newSegments.join('|'))
    }

  let timeOptions = []
  for (let i = 0; i < 24; i++) {
    timeOptions.push(`${i.toString().padStart(2, '0')}:00`)
    timeOptions.push(`${i.toString().padStart(2, '0')}:30`)
  }
  // presentation only
  timeOptions.push('00:00')
</script>

<svelte:window onkeydown={triggerShortcut} />

<div class="nav-header" class:ason={source.brandingClass === 'ason'}>
  {#if source.brandingClass === 'ason'}
    <img src={ason} alt="Ason Logo" class="logo" />
  {/if}
  <div class="nav-header-flex">
    <div class="title">
      <h2>{(title || '').trim()}</h2>
    </div>
    <nav class="controls">
      {#if source.brandingClass === 'aucklandcouncil'}
        <button class="export" onclick={triggerExport}>Export Data</button>
      {/if}
      <button
        title="Learn More"
        class="btn-expand"
        onclick={() =>
          document.getElementById('app').classList.toggle('map-view')}
      >
        <img alt="Toggle Details" src={expand} />
      </button>
      <button title="Close Location" class="btn-close" onclick={triggerClose}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24"
          viewBox="0 0 24 24"
          width="24"
          alt="Close Location"
          fill="#fff"
        >
          <path d="M0 0h24v24H0z" fill="none" />
          <path
            d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
          />
        </svg>
      </button>
    </nav>
  </div>
  {#if source.brandingClass === 'aucklandcouncil'}
    {@const aucklandLocations = [
      'home',
      'work',
      'leisure',
      'education',
      'shop',
      'escort',
      'business',
      'other',
    ]}
    {@const years = currentSegment.split('|').map((i) => i.split('-')[0])}
    {@const fromLocations = currentSegment
      .split('|')
      .map((i) => i.split('-')[2])}
    {@const toLocations = currentSegment.split('|').map((i) => i.split('-')[3])}
    {@const modes = currentSegment.split('|').map((i) => i.split('-')[4])}
    {@const times = Array.from(
      new Set(currentSegment.split('|').map((i) => i.split('-')[5]))
    )}
    {@const endTime = timeOptions[timeOptions.indexOf(times.slice(-1)[0]) + 1]}
    <nav class="auckland-controls">
      <div class="auckland-full-width auckland-year">
        {#each ['2023', '2018'] as year (year)}
          <label
            ><input
              onclick={triggerAucklandSegment(0, year, true)}
              type="radio"
              name="year"
              checked={years.includes(year)}
            />{year}</label
          >
          {#if year !== '2018'}
          &middot;&nbsp;
          {/if}
        {/each}
      </div>
      <div>
        <p><strong>Start Activity</strong></p>
        {#each aucklandLocations as location (location)}
          <label
            ><input
              onclick={triggerAucklandSegment(2, location)}
              type="checkbox"
              checked={fromLocations.includes(location)}
            />{location[0].toUpperCase() + location.slice(1)}</label
          >
        {/each}
      </div>
      <div>
        <p><strong>Modes</strong></p>
        {#each ['car', 'ride', 'walk', 'bus', 'ferry', 'train', 'bike'] as mode (mode)}
          <label
            ><input
              onclick={triggerAucklandSegment(4, mode)}
              type="checkbox"
              checked={modes.includes(mode)}
            />{mode[0].toUpperCase() + mode.slice(1)}</label
          >
        {/each}
      </div>
      <div>
        <p><strong>End Activity</strong></p>
        {#each aucklandLocations as location (location)}
          <label
            ><input
              onclick={triggerAucklandSegment(3, location)}
              type="checkbox"
              checked={toLocations.includes(location)}
            />{location[0].toUpperCase() + location.slice(1)}</label
          >
        {/each}
      </div>
      <div>
        <p><strong>Time</strong></p>
        <MultiRangeSlider
          min={0}
          max={timeOptions.length - 1}
          onChange={(a, b) => {
            if (a === b) return
            triggerAucklandSegment(5, timeOptions.slice(a, b))()
          }}
        />
         <small
          >{times[0]} to {endTime === '00:00' ? '24:00' : endTime}</small
        >
      </div>
    </nav>
  {:else}
  <div class="nav-header-grid">
    <div class="title">
      {#if source.detailsSecondaryControls}
        <nav class="secondary-controls" class:hidden={isControlsHidden}>
          <ul>
            {#each source.detailsSecondaryControls || [] as control}
              <li>
                <a
                  href="#"
                  class="btn-segment"
                  onclick={triggerSecondarySegment(control)}
                  class:selected={currentSegment.split('-')[0] ===
                    control.toLowerCase()}>{control}</a
                >
              </li>
            {/each}
          </ul>
        </nav>
      {/if}
    </div>
    <nav class="controls primary-controls">
      <ul>
        {#each source.detailsControls as control}
          <li>
            <a
              href="#"
              class="btn-segment"
              onclick={triggerSegment(control)}
              class:selected={(source.detailsSecondaryControls != null
                ? currentSegment.split('-')[1]
                : currentSegment
              ).startsWith(control.toLowerCase())}>{control}</a
            >
          </li>
        {/each}
      </ul>
    </nav>
    {#if populationCount !== ''}
      <p class="population-wrapper" class:hidden={isControlsHidden}>
        {#if populationLink}
          <a
            class="population-link"
            href={populationLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <strong class="population-label">{populationLabel}</strong>
            <span class="population-count"
              >{currentSegment.includes('comparison') &&
              parseInt(populationCount) >= 0
                ? '+'
                : undefined}{populationCount}</span
            >
          </a>
        {:else}
          <strong class="population-label">{populationLabel}</strong>
          <span class="population-count"
            >{currentSegment.includes('comparison') &&
            parseInt(populationCount) >= 0
              ? '+'
              : undefined}{populationCount}</span
          >
        {/if}
      </p>
    {/if}
    {#if source.brandingClass === 'ason' || source.brandingClass === 'statsnz'}
      <div class="mode-wrapper" class:hidden={isControlsHidden}>
        <ModeToggle bind:selection />
      </div>
    {/if}
  </div>
  {/if}
</div>

<style>
  .nav-header {
    padding: var(--sidebar-padding) var(--sidebar-padding)
      var(--sidebar-padding);
    background: var(--surface-bg-subtle);
    border-bottom: var(--border);
    position: sticky;
    top: 0;
    margin-bottom: 2rem;
    box-sizing: border-box;
    z-index: 2;
  }

  .nav-header-flex {
    display: flex;
    gap: 0.5rem;
  }

  .nav-header-grid {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 0.375rem;
    align-items: center;

    @media (max-width: 1020px) {
      grid-template-columns: 1fr;
    }
  }

  .nav-header .title {
    flex: 1;
    overflow: hidden;
  }

  .nav-header h2 {
    margin: 0.15rem 0 0.25rem;
    font-size: 2rem;
    line-height: 2.4rem;
    white-space: pre;
    overflow: hidden;
    text-overflow: ellipsis;
    text-transform: capitalize;

    @media (max-width: 1020px) {
      font-size: 1.5rem;
      line-height: 2rem;
      margin: 0 0 0.25rem;
    }
  }

  .nav-header a {
    color: var(--surface-text);
    text-decoration: none;
  }
  .nav-header a:hover {
    color: var(--surface-text-subtle);
    text-decoration: underline;
  }

  .nav-header p {
    font-size: 0.95rem;
    margin: 0;
  }

  .nav-header .controls {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .nav-header .controls,
  .mode-wrapper {
    text-align: right;
    @media (max-width: 1020px) {
      text-align: left;
    }
  }

  .nav-header button {
    border: 0;
    background: transparent;
    color: #ddd;
    font-family: inherit;
    appearance: none;
    -moz-appearance: none;
    -webkit-appearance: none;
  }

  .nav-header button {
    text-align: center;
    padding: 0.25rem;
    background: #111;
    border-radius: 50%;
    transition: 100ms ease all;
  }

  .nav-header button:hover {
    background: #444;
  }

  .nav-header button:active {
    background: #333;
  }

  button.export {
    border-radius: 4px;
    padding: 5px 10px;
    margin-right: 0.25rem;
  }

  .nav-header button svg,
  .nav-header button img {
    vertical-align: top;
    width: 24px;
    height: 24px;
  }

  .nav-header .controls a {
    display: inline-block;
    font-size: 0.95rem;
  }

  .nav-header a.selected {
    color: var(--surface-text);
    font-weight: bold;
  }

  .nav-header button.btn-expand {
    display: none;
  }

  :global(.map-view) .btn-expand {
    transform: rotate(-180deg);
  }

  @media (max-width: 800px) {
    .nav-header button.btn-expand {
      /*      transform: translate(36px, 0);*/
      display: inline-block;
    }
    /*.nav-header button.btn-close {
      display: none;
      opacity: 0;
      pointer-events: none;
    }*/
  }

  nav ul {
    display: inline-block;
    list-style-type: none;
    padding: 0;
    margin: 0;
  }
  nav li {
    display: inline-block;
  }
  .primary-controls {
    justify-content: end;
  }
  .primary-controls li:not(:last-child)::after,
  .secondary-controls li:not(:last-child)::after {
    content: '·';
    margin: 0 3px;
  }
  .ason img.logo {
    display: none;
  }
  p.population-wrapper {
    line-height: 26px;
    font-size: 0.9rem;

    @media (max-width: 1020px) {
      border-top: var(--border);
      margin-top: 0.375rem;
      padding-top: 0.375rem;
    }
  }
  .hidden {
    display: none;
  }
  @media (min-width: 800px) {
    .ason {
      height: auto;
    }
    .ason img.logo {
      height: 20px;
      display: inline-block;
    }
  }
  @media (max-width: 599px) {
    h2 {
      font-size: 1.5rem;
    }
  }

  .auckland-controls {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 1rem;

    .auckland-full-width {
      grid-column: span 2;
    }

    @media (800px < width <= 1020px), (width <= 550px) {
      grid-template-columns: 1fr;

      .auckland-full-width {
        grid-column: 1;
      }
    }

    .auckland-year {
      font-size: 18px;
    }

    p {
      margin: 1em 0 0.25em;
    }


    label {
      display: inline-block;
    }

    input[type="radio"] {
      display: none;
    }
    input[type="checkbox"] {
      margin-right: 0.25rem;
      margin-left: 0;
      accent-color: #0073bd;
      cursor: pointer;
    }
    label:has(input[type="checkbox"]) {
      margin-right: 0.5rem;
      font-size: 0.9em;
      cursor: pointer;

      &:hover {
        text-decoration: underline;
      }
    }
    label:has(input[type="radio"]):hover {
      text-decoration: underline;
      cursor: pointer;
    }
    label:has(input[type="radio"]:checked) {
      font-weight: bold;
    }
  }
</style>
