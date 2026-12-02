<script>
  import {
    axisLeft,
    scaleLinear,
    min,
    max,
    scaleBand,
    select,
    axisBottom,
    stack,
    stackOffsetDiverging,
  } from 'd3'
  import GraphTooltip from './GraphTooltip.svelte'
  import { getSource } from '../../sources'
  import { formatPercentage } from '../../data'

  const { data, baseline, isComparison } = $props()
  const width = 300
  const height = 300

  // has both the NZ & AU strings in here
  const getColor = (category) => {
    const colorMap = {
      'Drive a private car, truck or van': '#EF6C00',
      'Car, as driver': '#EF6C00',
      'car': '#EF6C00',
      'Drive a company car, truck or van': '#FF9800',
      Truck: '#FF9800',
      'Motorbike/scooter': '#D35400',
      'Passenger in a car, truck, van, or company bus': '#9C27B0',
      'ride': '#9C27B0',
      'Car, as passenger': '#9C27B0',
      'Taxi/ride-share service': '#8E44AD',
      'Public bus': '#FFC107',
      Bus: '#FFC107',
      'bus': '#FFC107',
      'School bus': '#FFEB3B',
      'Walk or jog': '#4CAF50',
      'Walked only': '#4CAF50',
      'walk': '#4CAF50',
      Bicycle: '#CDDC39',
      bike: '#CDDC39',
      Train: '#3F51B5',
      'train': '#3F51B5',
      'Tram/light rail': '#2980b9',
      Ferry: '#2196F3',
      'ferry': '#2196F3',
      'Work at home': '#607D8B',
      'Worked at home': '#607D8B',
      'Not applicable': '#BDC3C7',
      'Did not go to work': '#95a5a6',
      Other: '#9E9E9E',
      'Other Mode': '#9E9E9E',
    }
    return colorMap[category] || '#888'
  }

  const categorizeData = (data, level) => {
    const source = getSource()
    // our super high level categories
    let categories = {
      Drive: ['car', 'truck', 'taxi'],
      Transit: ['bus', 'public bus', 'school bus', 'train', 'ferry', 'tram'],
      Active: ['walk', 'bicycle'],
      Other: [],
    }
    if (level === 2) {
      categories = {
        Drive: ['drive', 'truck', 'motorbike', 'car'],
        Bus: ['bus', 'public bus', 'school bus'],
        Passenger: ['passenger', 'taxi', 'ride'],
        Train: ['train', 'tram'],
        Ferry: ['ferry'],
        Walk: ['walk'],
        Cycle: ['bicycle', 'bike'],
        WFH: ['home'],
        'Didn’t work': ['not go to work'],
        Other: [],
      }

      if (source.brandingClass === 'statsnz') {
        delete categories['Didn’t work']
      } else if (source.brandingClass === 'aucklandcouncil') {
        delete categories['Didn’t work']
        delete categories['WFH']
      }
    }

    // map the categories the other way around
    // this just makes writing the above definitions easier
    const categoryMap = {}
    Object.keys(categories).forEach((c) => {
      categories[c].forEach((i) => {
        categoryMap[i] = c
      })
      // sets it to empty, so we can use them as buckets
      categories[c] = {}
    })

    // pops everything into the right category
    const buckets = {}
    Object.keys(data).forEach((category) => {
      buckets[category] = Object.assign({}, categories)
      Object.keys(data[category]).forEach((row) => {
        let finalCategory = 'Other'
        Object.keys(categoryMap).forEach((c) => {
          if (row.toLowerCase().includes(c)) {
            finalCategory = categoryMap[c]
          }
        })
        if (buckets[category][finalCategory][row] === undefined) {
          buckets[category][finalCategory][row] = 0
        }
        buckets[category][finalCategory][row] += data[category][row]
      })
    })

    return buckets
  }

  const convertToRows = (data, keys) => {
    let total = 0
    const rows = Object.keys(data).map((category) => {
      const overall = {
        total: 0,
      }
      keys.forEach((i) => {
        if (i === 'Total') return
        overall[i] = data[category][i] || 0
        overall.total += overall[i]
        total += overall[i]
      })
      overall.category = category
      return overall
    })
    rows.sort((a, b) => a.total - b.total)
    // the Total in the dataset is more accurate than the sum
    if (data.Other.Total > 0) {
      total = data.Other.Total
    }
    return [rows, total]
  }

  const categorizationLevel = 2
  const bucket = $derived(categorizeData({ data }, categorizationLevel).data)

  const keys = $derived(
    Object.keys(bucket)
      .map((i) => {
        const order = Object.keys(bucket[i])
        order.sort((a, b) => bucket[i][b] - bucket[i][a])
        return order
      })
      .flat()
  )
  const [rows, total] = $derived(convertToRows(bucket, keys))

  const paddedWidth = width - 85
  const paddedHeight = height - 25

  const x = $derived(
    scaleLinear()
      .range([0, paddedWidth])
      .domain([
        Math.min(min(rows, (d) => d.total) - (isComparison ? 10 : 0), 0),
        max(rows, (d) => d.total),
      ])
      .nice()
  )
  const y = $derived(
    scaleBand()
      .range([paddedHeight, 0])
      .paddingInner(0.05)
      .align(0.1)
      .domain(rows.map((d) => d.category))
  )

  // generate grid
  let grid = $state(null)
  $effect(() =>
    select(grid)
      .call(axisBottom(x).ticks(5).tickSize(-paddedHeight).tickFormat(''))
      .select('.domain')
      .style('display', 'none')
  )

  // generate axis
  let yaxis = $state(null)
  $effect(() =>
    select(yaxis)
      .call(axisLeft(y).tickSize(0))
      .style('font-family', 'inherit')
      .style('font-size', '0.6875rem')
      .selectAll('text')
      .style('transform', 'translate(-2px, 0)')
  )

  let xaxis = $state(null)
  $effect(() =>
    select(xaxis)
      .call(axisBottom(x).ticks(5, 's'))
      .style('font-family', 'inherit')
      .style('font-size', '0.6875rem')
      .selectAll('text')
      .style('transform', 'translate(0, 4px)')
  )

  const stacked = $derived(
    stack().keys(keys).offset(stackOffsetDiverging)(rows)
  )

  let tooltipOpacity = $state(0)
  let tooltipPosition = $state([0, 0])
  let tooltipContent = $state([])
</script>

<svg {width} {height} viewBox="0 0 {width} {height}">
  <g transform="translate(60, 0)">
    <g bind:this={yaxis} class="axis" />
    <g bind:this={grid} transform="translate(0, {paddedHeight})" class="grid" />
    <g
      bind:this={xaxis}
      transform="translate(0, {paddedHeight})"
      class="axis"
    />
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <g
      onpointerenter={() => (tooltipOpacity = 1)}
      onpointerleave={() => (tooltipOpacity = 0)}
      onpointermove={(e) => {
        tooltipPosition = [e.clientX, e.clientY]
        const keyName = e.target.dataset.name[0].toUpperCase() + e.target.dataset.name.slice(1)
        const keyValue = parseInt(e.target.dataset.value)
        let percentage = keyValue / total
        if (baseline[keyName]) {
          percentage = (baseline[keyName] + keyValue) / baseline[keyName] - 1
        }

        tooltipContent = [
          [
            keyName,
            `${isComparison && keyValue >= 0 ? '+' : ''}${keyValue.toLocaleString()}${formatPercentage(percentage, isComparison)}`,
          ],
        ]
      }}
    >
      {#each stacked as bar}
        <g fill={getColor(bar.key)}>
          {#each bar as segment}
            {@const dataValue = segment.data[bar.key]}
            {@const width = x(segment[1]) - x(segment[0])}
            {#if dataValue !== 0 && !isNaN(width)}
              <rect
                data-name={bar.key}
                data-value={dataValue}
                x={x(segment[0])}
                y={y(segment.data.category)}
                {width}
                height={y.bandwidth() - 3}
              />
            {/if}
          {/each}
        </g>
      {/each}
    </g>
  </g>
</svg>

<GraphTooltip
  opacity={tooltipOpacity}
  content={tooltipContent}
  x={tooltipPosition[0]}
  y={tooltipPosition[1]}
/>

<style>
  svg {
    font-family: 'Fira Sans Condensed', 'Fira Sans', sans-serif;
  }
  .axis {
    color: var(--surface-text);
    user-select: none;
  }
  .grid {
    color: var(--surface-gridlines);
  }
</style>
