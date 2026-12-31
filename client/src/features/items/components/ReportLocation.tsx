import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import LocationSelector, { LocationState } from '../components/LocationSelector';
import MapClickHandler from './MapClickHandler';
import { ShieldCheck, Navigation } from 'lucide-react';
import type { NearbyStation } from '../utils/reportLocation';

interface Props {
  location: LocationState;
  setLocation: (location: LocationState) => void;
  externalLocation: LocationState | null;
  mapPosition: [number, number] | null;
  setMapPosition: (position: [number, number]) => void;
  nearestPolice: NearbyStation | null;
  isSearchingPolice: boolean;
  hasSearchedPolice: boolean;
  formData: { type: string; handedToPolice: boolean };
  onHandoverChange: (checked: boolean) => void;
}

export default function ReportLocation({
  location, setLocation, externalLocation, mapPosition, setMapPosition,
  nearestPolice, isSearchingPolice, hasSearchedPolice, formData, onHandoverChange,
}: Props) {
  const { t } = useTranslation();
  return (
    <div className="space-y-4 pt-6 border-t border-gray-100 dark:border-slate-700">
      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 border-l-4 border-brand-700 pl-3">
        {t('report.location')}
      </h3>
      <LocationSelector
        initialLocation={location}
        onLocationChange={setLocation}
        externalLocation={externalLocation}
        required
      />

      <div className="mt-4">
        <p id="report-map-label" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          {t('report.markLocation')}
        </p>
        <div role="group" aria-labelledby="report-map-label" className="h-72 w-full rounded-2xl overflow-hidden border border-gray-200 dark:border-slate-600 z-0 relative shadow-inner mb-2">
          <MapContainer
            center={[7.8731, 80.7718]}
            zoom={7}
            scrollWheelZoom={true}
            className="h-full w-full"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap"
            />
            <MapClickHandler setPosition={setMapPosition} />
            {mapPosition && <Marker position={mapPosition} />}
          </MapContainer>
        </div>

        {/* Police Station Suggestion Widget */}
        {formData.type === 'FOUND' && isSearchingPolice && (
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 animate-pulse bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-100 dark:border-slate-700 mt-2">
            <div className="w-4 h-4 border-2 border-brand-700 border-t-transparent rounded-full animate-spin mr-3"></div>
            Scanning for nearest police stations...
          </div>
        )}

        {formData.type === 'FOUND' &&
          !isSearchingPolice &&
          hasSearchedPolice &&
          !nearestPolice && (
            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-100 dark:border-slate-700 mt-2">
              <ShieldCheck className="w-5 h-5 text-gray-400 mr-2 dark:text-slate-400" />
              No police stations detected within a 15km radius.
            </div>
          )}

        {formData.type === 'FOUND' && nearestPolice && !isSearchingPolice && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-2 overflow-hidden dark:bg-blue-900/25 dark:border-blue-800"
          >
            <div className="flex items-start">
              <div className="bg-blue-100 p-2 rounded-full mr-4 dark:bg-blue-900/25">
                <ShieldCheck className="w-6 h-6 text-blue-700 dark:text-blue-300" />
              </div>
              <div className="flex-grow">
                <h4 className="font-bold text-blue-900 dark:text-blue-300">
                  Nearby police station
                </h4>
                <p className="text-sm text-blue-800 mt-1 mb-3 dark:text-blue-300">
                  <strong>{nearestPolice.name}</strong> just{' '}
                  {nearestPolice.distance.toFixed(1)} km away from this location. You can
                  contact the station for advice about safely handing over this item.
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${nearestPolice.lat},${nearestPolice.lon}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center text-xs font-bold bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm"
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    Get Directions
                  </a>

                  <label className="flex items-center space-x-2 cursor-pointer bg-white dark:bg-slate-800/60 px-3 py-2 rounded-lg border border-blue-200 hover:bg-white dark:bg-slate-800 transition-colors dark:border-blue-800">
                    <input
                      type="checkbox"
                      checked={formData.handedToPolice}
                      onChange={(e) => onHandoverChange(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 dark:text-blue-300 dark:border-slate-700"
                    />
                    <span className="text-sm font-semibold text-blue-900 dark:text-blue-300">
                      I handed this item to {nearestPolice.name}
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
