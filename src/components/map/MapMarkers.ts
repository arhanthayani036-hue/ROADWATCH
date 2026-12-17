import L from 'leaflet';
import type { IssueSeverity, IssueStatus } from '../../types/civic';
import { SEVERITY_META } from '../../utils/constants';

export function createCivicMarkerIcon(severity: IssueSeverity, status: IssueStatus): L.DivIcon {
  const color = status === 'resolved' ? '#0D9488' : SEVERITY_META[severity].hex;
  const ring = status === 'resolved' ? '#99F6E4' : '#FFFFFF';

  return L.divIcon({
    className: 'roadwatch-marker-pin',
    iconSize: [30, 38],
    iconAnchor: [15, 38],
    popupAnchor: [0, -34],
    html: `
      <svg width="30" height="38" viewBox="0 0 30 38" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 1C7.82 1 2 6.82 2 14C2 23.75 15 36.5 15 36.5C15 36.5 28 23.75 28 14C28 6.82 22.18 1 15 1Z" fill="${color}" stroke="#0B1F3A" stroke-width="2"/>
        <circle cx="15" cy="14" r="5.5" fill="${ring}"/>
      </svg>
    `,
  });
}

export function createMissingAlertIcon(): L.DivIcon {
  return L.divIcon({
    className: 'roadwatch-marker-pin',
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -36],
    html: `
      <svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 1C8.27 1 2 7.27 2 15C2 25.5 16 38.5 16 38.5C16 38.5 30 25.5 30 15C30 7.27 23.73 1 16 1Z" fill="#0B1F3A" stroke="#14B8A6" stroke-width="2.2"/>
        <circle cx="16" cy="12" r="3.5" fill="#F8FAFC"/>
        <path d="M10.5 21C10.5 18 12.9 16.5 16 16.5C19.1 16.5 21.5 18 21.5 21" stroke="#14B8A6" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `,
  });
}

export function createPickerPinIcon(): L.DivIcon {
  return L.divIcon({
    className: 'roadwatch-marker-pin',
    iconSize: [34, 42],
    iconAnchor: [17, 42],
    html: `
      <svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M17 1C8.72 1 2 7.72 2 16C2 27.2 17 40.5 17 40.5C17 40.5 32 27.2 32 16C32 7.72 25.28 1 17 1Z" fill="#0D9488" stroke="#0B1F3A" stroke-width="2.2"/>
        <circle cx="17" cy="16" r="6" fill="#FFFFFF"/>
      </svg>
    `,
  });
}
