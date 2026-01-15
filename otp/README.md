# OTP2 Setup for SlugRoute

## Prerequisites
- Docker installed and running

## Setup Steps

### 1. Download OSM Data

Download a Santa Cruz / UCSC area OSM extract in `.osm.pbf` format.

**Recommended sources:**
- [BBBike Extract](https://extract.bbbike.org/) - Custom area extract (best for small areas)
- [Geofabrik California](https://download.geofabrik.de/north-america/us/california.html) - Full state (large)

Place the file in this directory (`otp/`) and rename it to `santa-cruz.osm.pbf`.

### 2. Build the Graph

First time only - OTP needs to build a routing graph from the OSM data:

```bash
docker run -it --rm \
  -v "${PWD}/otp:/var/opentripplanner" \
  opentripplanner/opentripplanner:latest \
  --build --save
```

This creates `graph.obj` in the `otp/` directory (~2-5 minutes).

### 3. Start OTP Server

Once the graph is built, start the server:

```bash
docker run -it --rm -p 8080:8080 \
  -v "${PWD}/otp:/var/opentripplanner" \
  opentripplanner/opentripplanner:latest \
  --load --serve
```

Or build and serve in one command (slower startup each time):

```bash
docker run -it --rm -p 8080:8080 \
  -v "${PWD}/otp:/var/opentripplanner" \
  opentripplanner/opentripplanner:latest \
  --build --serve
```

### 4. Verify OTP is Running

- GraphQL Playground: http://localhost:8080/graphiql
- Health check: http://localhost:8080/otp/actuators/health

### Test Query

In the GraphiQL interface, try:

```graphql
{
  plan(
    from: {lat: 36.9916, lon: -122.0583}
    to: {lat: 36.9997, lon: -122.0615}
    transportModes: [{mode: WALK}]
  ) {
    itineraries {
      duration
      legs {
        mode
        startTime
        endTime
        distance
        legGeometry {
          points
        }
      }
    }
  }
}
```

## BCycle Bike Share Integration

OTP is configured to fetch real-time bike availability data from BCycle Santa Cruz via GBFS.

**GBFS Feed URL:** https://gbfs.bcycle.com/bcycle_santacruz/gbfs.json

The `router-config.json` includes a bike rental updater that polls the GBFS feed every 60 seconds for real-time bike and dock availability at each station.

### Test Bike Rental Query

```graphql
{
  plan(
    from: {lat: 36.9916, lon: -122.0583}
    to: {lat: 36.9997, lon: -122.0615}
    transportModes: [
      {mode: WALK},
      {mode: BICYCLE, qualifier: RENT}
    ]
  ) {
    itineraries {
      duration
      legs {
        mode
        rentedBike
        from {
          name
          bikeRentalStation {
            name
            bikesAvailable
            spacesAvailable
          }
        }
        to {
          name
          bikeRentalStation {
            name
            bikesAvailable
            spacesAvailable
          }
        }
        legGeometry {
          points
        }
      }
    }
  }
}
```

## File Structure

```
otp/
├── build-config.json    # Graph build configuration
├── router-config.json   # Runtime routing configuration (includes BCycle GBFS)
├── santa-cruz.osm.pbf   # OSM data (you provide this)
├── graph.obj            # Built graph (generated)
└── README.md            # This file
```

## Troubleshooting

**"No graph found"**: Run the build step first to create `graph.obj`

**"Out of memory"**: Add memory limit to docker: `-e JAVA_OPTS="-Xmx2G"`

**Slow graph build**: Normal for first run. Use `--save` and `--load` to avoid rebuilding.

