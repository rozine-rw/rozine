import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { MapHandle } from '@/lib/investor/map-clusters';
import type { MapPoint } from '@/types/investor';

/** OpenStreetMap vector tiles from OpenFreeMap, drawn by MapLibre (BRS v4.1 MAP-R02, OD-28). */
export const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

/** Rwanda with a margin: zooming out shows the whole country and never much beyond it. */
const RWANDA_BOUNDS: [[number, number], [number, number]] = [
    [28.3, -3.3],
    [31.5, -0.6],
];

export function createMap(
    container: HTMLElement,
    centre: MapPoint,
    zoom: number,
): MapHandle {
    const map = new maplibregl.Map({
        container,
        style: MAP_STYLE,
        center: [centre.longitude, centre.latitude],
        zoom,
        minZoom: 6.5,
        maxZoom: 18,
        maxBounds: RWANDA_BOUNDS,
        attributionControl: { compact: true },
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }));

    return {
        project: (point) => map.project([point.longitude, point.latitude]),
        zoom: () => map.getZoom(),
        flyTo: (point, to) =>
            map.flyTo({ center: [point.longitude, point.latitude], zoom: to }),
        onView: (listener) => {
            map.on('load', listener);
            map.on('move', listener);
            map.on('resize', listener);
        },
        remove: () => map.remove(),
    };
}
