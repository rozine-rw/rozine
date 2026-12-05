import type { MapPoint, PortfolioMapBusiness } from '@/types/investor';

/** How one business is drawn (MAP-R02): held, raising, or held and raising again. */
export type MapPinKind = 'held' | 'raising' | 'both';

/** A thing to draw: a site pin (Exact) or a soft district circle (District only). */
export type MapMark = MapPoint & {
    key: string;
    business: PortfolioMapBusiness;
    kind: MapPinKind;
    shape: 'pin' | 'area';
};

/** The calls the Portfolio map makes on a map, so tests can stand in a fake for MapLibre. */
export type MapHandle = {
    project: (point: MapPoint) => { x: number; y: number };
    zoom: () => number;
    flyTo: (point: MapPoint, zoom: number) => void;
    onView: (listener: () => void) => void;
    remove: () => void;
};

export type MapFilter = 'all' | 'mine' | 'raising';

/** A group of marks close together at the current zoom; a single mark is a group of one. */
export type MapCluster = MapPoint & { key: string; marks: MapMark[] };

export function pinKind(business: PortfolioMapBusiness): MapPinKind {
    if (business.held !== null && business.raising !== null) {
        return 'both';
    }

    return business.held !== null ? 'held' : 'raising';
}

/**
 * The chips' choice (MAP-R02): My businesses shows every business held, Raising every business with
 * a raise open now, All both.
 */
export function visibleBusinesses(
    businesses: PortfolioMapBusiness[],
    filter: MapFilter,
): PortfolioMapBusiness[] {
    return businesses.filter((business) =>
        filter === 'mine'
            ? business.held !== null
            : filter === 'raising'
              ? business.raising !== null
              : true,
    );
}

/** Every mark of the businesses shown: one pin per Exact site, one circle per District business. */
export function marksOf(businesses: PortfolioMapBusiness[]): MapMark[] {
    return businesses.flatMap((business): MapMark[] => {
        const kind = pinKind(business);

        if (business.visibility === 'district') {
            return business.district_centre === null
                ? []
                : [
                      {
                          ...business.district_centre,
                          key: `${business.id}:area`,
                          business,
                          kind,
                          shape: 'area',
                      },
                  ];
        }

        return business.sites.map((site) => ({
            latitude: site.latitude,
            longitude: site.longitude,
            key: `${business.id}:${site.id}`,
            business,
            kind,
            shape: 'pin' as const,
        }));
    });
}

/**
 * Group marks whose screen positions fall within `radius` pixels of a group's first mark, in input
 * order, so pins that overlap at the current zoom become one numbered cluster (MAP-R02).
 */
export function clusterMarks(
    marks: MapMark[],
    project: (mark: MapMark) => { x: number; y: number },
    radius = 40,
): MapCluster[] {
    const groups: { x: number; y: number; marks: MapMark[] }[] = [];

    for (const mark of marks) {
        const at = project(mark);
        const near = groups.find(
            (group) => Math.hypot(group.x - at.x, group.y - at.y) < radius,
        );

        if (near) {
            near.marks.push(mark);
        } else {
            groups.push({ x: at.x, y: at.y, marks: [mark] });
        }
    }

    return groups.map((group) => ({
        key: group.marks.map((mark) => mark.key).join('|'),
        marks: group.marks,
        latitude:
            group.marks.reduce((sum, mark) => sum + mark.latitude, 0) /
            group.marks.length,
        longitude:
            group.marks.reduce((sum, mark) => sum + mark.longitude, 0) /
            group.marks.length,
    }));
}
