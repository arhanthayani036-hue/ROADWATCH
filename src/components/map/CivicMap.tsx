import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import type { CivicIssue } from '../../types/civic';
import type { MissingPersonCase } from '../../types/missing';
import { CATEGORY_LABELS, DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/formatters';
import { IssueStatusBadge, SeverityBadge } from '../ui/Badges';
import { createCivicMarkerIcon, createMissingAlertIcon } from './MapMarkers';

function RecenterHelper({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
  }, [map, center]);
  return null;
}

interface CivicMapProps {
  issues: CivicIssue[];
  missingCases?: MissingPersonCase[];
  showIssues?: boolean;
  showMissing?: boolean;
  center?: [number, number];
  zoom?: number;
  heightClass?: string;
}

export function CivicMap({
  issues,
  missingCases = [],
  showIssues = true,
  showMissing = true,
  center = DEFAULT_MAP_CENTER,
  zoom = DEFAULT_MAP_ZOOM,
  heightClass = 'h-[480px]',
}: CivicMapProps) {
  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-card ${heightClass}`}>
      <MapContainer center={center} zoom={zoom} className="h-full w-full" scrollWheelZoom>
        <RecenterHelper center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {showIssues &&
          issues.map((issue) => (
            <Marker
              key={issue.id}
              position={[issue.latitude, issue.longitude]}
              icon={createCivicMarkerIcon(issue.severity, issue.status)}
            >
              <Popup>
                <div className="p-3 space-y-2 max-w-[250px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {issue.trackingCode}
                    </span>
                    <SeverityBadge severity={issue.severity} />
                  </div>
                  <h4 className="text-sm font-bold text-navy-900 leading-snug">{issue.title}</h4>
                  <p className="text-xs text-slate-600">
                    {CATEGORY_LABELS[issue.category]} · {issue.ward}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <IssueStatusBadge status={issue.status} />
                    <span className="text-[11px] text-slate-400">
                      {formatRelativeTime(issue.createdAt)}
                    </span>
                  </div>
                  <Link
                    to={`/issues/${issue.id}`}
                    className="mt-1 block w-full rounded-lg bg-navy-900 px-3 py-1.5 text-center text-xs font-semibold text-white hover:bg-navy-800"
                  >
                    Track Issue
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}

        {showMissing &&
          missingCases
            .filter((c) => c.verificationStatus === 'verified')
            .map((person) => (
              <Marker
                key={person.id}
                position={[person.lastSeenLatitude, person.lastSeenLongitude]}
                icon={createMissingAlertIcon()}
              >
                <Popup>
                  <div className="p-3 space-y-2 max-w-[250px]">
                    <span className="inline-block rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-700 border border-rose-200">
                      Verified Demo Alert · {person.caseCode}
                    </span>
                    <h4 className="text-sm font-bold text-navy-900">{person.fullName}</h4>
                    <p className="text-xs text-slate-600">
                      Last seen: {person.lastSeenArea}
                    </p>
                    <Link
                      to={`/missing/${person.id}`}
                      className="block w-full rounded-lg bg-teal-600 px-3 py-1.5 text-center text-xs font-semibold text-white hover:bg-teal-700"
                    >
                      View &amp; Report Sighting
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
      </MapContainer>
    </div>
  );
}
