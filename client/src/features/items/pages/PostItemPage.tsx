import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import api from '../../../services/api';
import type { LocationState } from '../components/LocationSelector';
import AIItemIdentifier from '../components/AIItemIdentifier';
import VoiceReporter from '../components/VoiceReporter';
import {
  Search,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import PageNavigation from '../../../components/common/PageNavigation';
import { useOwnershipProofs } from '../hooks/useOwnershipProofs';
import { buildItemFormData } from '../utils/itemFormData';
import ReportDetails from '../components/ReportDetails';
import ReportLocation from '../components/ReportLocation';
import ReportProofFields from '../components/ReportProofFields';
import { findNearestStation, reverseGeocode, type NearbyStation } from '../utils/reportLocation';

type SuggestedDetails = Partial<Record<'title' | 'category' | 'description' | 'color' | 'brand' | 'model', string>>;

const PostItemPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const route = useLocation();
  const { user, loading: authLoading } = useAuth();
  const requestedType = params.get('type');
  const [currentStep, setCurrentStep] = useState(
    requestedType === 'LOST' || requestedType === 'FOUND' ? 2 : 1
  );
  const [stepError, setStepError] = useState('');
  const stepHeading = React.useRef<HTMLHeadingElement>(null);
  const reportForm = React.useRef<HTMLFormElement>(null);
  const previousStep = React.useRef(currentStep);
  React.useEffect(() => {
    if (previousStep.current === currentStep) return;
    previousStep.current = currentStep;
    stepHeading.current?.focus();
  }, [currentStep]);
  const goToStep = (step: number, error = '') => {
    setStepError(error);
    setCurrentStep(step);
  };
  const focusField = (name: string) => {
    reportForm.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();
  };
  const nextStep = () => {
    if (
      currentStep === 2 &&
      (!formData.title.trim() || !formData.description.trim() || !formData.date)
    ) {
      setStepError(t('report.detailsRequired'));
      const name = !formData.title.trim()
        ? 'title'
        : !formData.description.trim()
          ? 'description'
          : 'date';
      focusField(name);
      return;
    }
    if (currentStep === 3 && (!location.province || !location.district || !location.city)) {
      setStepError(t('report.locationRequired'));
      focusField(!location.province ? 'province' : !location.district ? 'district' : 'city');
      return;
    }
    goToStep(currentStep + 1);
  };
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [location, setLocation] = useState<LocationState>({
    province: '',
    district: '',
    city: '',
  });
  const [externalLocation, setExternalLocation] = useState<LocationState | null>(null);
  const [mapPosition, setMapPosition] = useState<[number, number] | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [aiMetadata, setAiMetadata] = useState<unknown>(null);

  // Police Station Recommendation State
  const [nearestPolice, setNearestPolice] = useState<NearbyStation | null>(null);
  const [isSearchingPolice, setIsSearchingPolice] = useState(false);
  const [hasSearchedPolice, setHasSearchedPolice] = useState(false);

  const proofs = useOwnershipProofs();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: requestedType === 'FOUND' ? 'FOUND' : 'LOST',
    category: 'Electronics',
    color: '',
    brand: '',
    model: '',
    date: '',
    contactNumber: '',
    securityQuestion: '',
    handedToPolice: false,
    policeStationName: '',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  React.useEffect(() => {
    if (mapPosition) {
      const fetchPolice = () => {
        if (formData.type !== 'FOUND') return;
        setIsSearchingPolice(true);
        setNearestPolice(null);

        const closest = findNearestStation(mapPosition);
        if (closest) {
          const stationName = closest.name;
          setNearestPolice(closest);
          setFormData((prev) => ({
            ...prev,
            policeStationName: stationName,
          }));
        }

        setIsSearchingPolice(false);
        setHasSearchedPolice(true);
      };

      // 500ms debounce
      const timeout = setTimeout(() => {
        reverseGeocode(mapPosition, setExternalLocation);
        fetchPolice();
      }, 500);
      return () => clearTimeout(timeout);
    } else {
      setNearestPolice(null);
      setHasSearchedPolice(false);
    }
  }, [mapPosition, formData.type]);

  const applySuggestedDetails = (details: SuggestedDetails) => {
    setFormData((prev) => ({
      ...prev,
      title: details.title || prev.title,
      category: details.category || prev.category,
      description: details.description || prev.description,
      color: details.color || prev.color,
      brand: details.brand || prev.brand,
      model: details.model || prev.model,
    }));
  };

  const handleApplyAIResults = (details: SuggestedDetails & { aiIdentification?: unknown }) => {
    applySuggestedDetails(details);
    if (details.aiIdentification) {
      setAiMetadata(details.aiIdentification);
    }
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'AI Details Applied!',
      text: 'Form fields have been updated.',
      showConfirmButton: false,
      timer: 2500,
    });
  };

  const handleApplyVoiceResults = (data: SuggestedDetails) => {
    applySuggestedDetails(data);
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Voice Details Applied!',
      text: 'Form fields have been populated from your voice report.',
      showConfirmButton: false,
      timer: 2500,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep < 4) {
      nextStep();
      return;
    }
    if (!formData.contactNumber.trim()) {
      setStepError(t('report.phoneRequired'));
      focusField('contactNumber');
      return;
    }
    if (!location.province || !location.district || !location.city) {
      goToStep(3, t('report.locationRequired'));
      return;
    }

    setIsSubmitting(true);
    try {
      const data = buildItemFormData({
        mode: 'create', fields: formData, location, mapPosition, imageFile, proofs: proofs.ownershipProofs,
      });

      if (aiMetadata) {
        data.append('aiIdentified', 'true');
        data.append('aiIdentification', JSON.stringify(aiMetadata));
      }

      const response = await api.post('/items', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      Swal.fire({
        title: 'Successfully Posted!',
        text: 'Your report is now visible to the community.',
        icon: 'success',
        confirmButtonColor: '#800000',
      });
      navigate(`/?highlight=${response.data._id}`);
    } catch (error: any) {
      setStepError(
        error.response?.data?.message || 'Your report could not be published. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading)
    return (
      <p role="status" className="ui-muted p-8 text-center">
        Loading your account…
      </p>
    );
  if (!user)
    return (
      <section className="ui-panel mx-auto max-w-lg p-8">
        <h1 className="text-2xl font-bold">Sign in to report an item</h1>
        <p className="ui-muted my-4">
          Your account lets you edit your report and speak with people who can help.
        </p>
        <Link to="/login" state={{ from: route.pathname + route.search }} className="ui-primary">
          Sign in
        </Link>
      </section>
    );

  return (
    <>
      <PageNavigation />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 sm:p-8"
      >
        <div className="mb-8 border-b border-gray-100 dark:border-slate-700 pb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            {t('report.heading')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            {t('report.intro')}
          </p>
        </div>

        <ol aria-label={t('report.progress')} className="mb-8 grid grid-cols-4 gap-2">
          {['type', 'details', 'location', 'contact'].map((label, index) => (
            <li
              key={label}
              aria-current={currentStep === index + 1 ? 'step' : undefined}
              className="min-w-0 text-center"
            >
              <span
                className={
                  'mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold ' +
                  (currentStep >= index + 1
                    ? 'border-brand-700 bg-brand-700 text-white'
                    : 'border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400')
                }
              >
                {index + 1}
              </span>
              <span
                className={
                  'block text-xs leading-5 ' +
                  (currentStep === index + 1
                    ? 'font-semibold text-brand-700 dark:text-brand-300'
                    : 'ui-muted')
                }
              >
                {t(`report.${label}`)}
              </span>
            </li>
          ))}
        </ol>

        <h2 ref={stepHeading} tabIndex={-1} className="mb-4 text-xl font-semibold outline-none">
          {t('report.step', {
            step: currentStep,
            label: t(`report.${['type', 'details', 'location', 'contactAndOwnership'][currentStep - 1]}`),
          })}
        </h2>
        <form
          ref={reportForm}
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isSubmitting}
          aria-describedby={stepError ? 'report-error' : undefined}
          className="space-y-8"
        >
          {stepError && (
            <p
              id="report-error"
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
            >
              {stepError}
            </p>
          )}
          {/* Step 1: Core Intent */}
          {currentStep === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4"
            >
              <button
                type="button"
                onClick={() => {
                  setFormData({ ...formData, type: 'LOST' });
                  goToStep(2);
                }}
                className="ui-panel flex flex-col items-center justify-center p-6 text-center hover:border-brand-700 focus-visible:border-brand-700"
              >
                <div className="mb-4 rounded-xl bg-brand-50 p-3 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
                  <Search className="h-7 w-7" />
                </div>
                <span className="mb-2 text-xl font-bold">{t('report.lost')}</span>
                <span className="ui-muted">{t('report.lostHelp')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFormData({ ...formData, type: 'FOUND' });
                  goToStep(2);
                }}
                className="ui-panel flex flex-col items-center justify-center p-6 text-center hover:border-brand-700 focus-visible:border-brand-700"
              >
                <div className="mb-4 rounded-xl bg-brand-50 p-3 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <span className="mb-2 text-xl font-bold">{t('report.found')}</span>
                <span className="ui-muted">{t('report.foundHelp')}</span>
              </button>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <details className="ui-panel p-4">
                <summary className="min-h-[44px] cursor-pointer text-sm font-semibold">
                  {t('report.voiceOrPhoto')}
                </summary>
                <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* Smart Voice Reporting Section */}
                  <VoiceReporter onApplyResults={handleApplyVoiceResults} />

                  {/* Smart Item Identification Section */}
                  <AIItemIdentifier
                    imageFile={imageFile}
                    onImageChange={(file) => setImageFile(file)}
                    onApplyResults={handleApplyAIResults}
                  />
                </div>
              </details>
              <ReportDetails formData={formData} handleInputChange={handleInputChange} />
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <ReportLocation
                location={location}
                setLocation={setLocation}
                externalLocation={externalLocation}
                mapPosition={mapPosition}
                setMapPosition={setMapPosition}
                nearestPolice={nearestPolice}
                isSearchingPolice={isSearchingPolice}
                hasSearchedPolice={hasSearchedPolice}
                formData={formData}
                onHandoverChange={(handedToPolice) => setFormData({ ...formData, handedToPolice })}
              />
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              {/* Private ownership details */}
              {formData.type === 'LOST' && (
                <ReportProofFields {...proofs} />
              )}

              {/* Security / Blind Claim */}
              <div className="space-y-4 pt-6 border-t border-gray-100 dark:border-slate-700">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 border-l-4 border-brand-700 pl-3">
                  {t('report.contactAndOwnership')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="report-contactNumber"
                      className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
                    >
                      {t('report.phone')}
                    </label>
                    <input
                      id="report-contactNumber"
                      required
                      type="tel"
                      autoComplete="tel"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleInputChange}
                      placeholder="07XXXXXXXX"
                      className="ui-field"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="report-securityQuestion"
                      className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
                    >
                      {t('report.ownershipQuestion')}
                    </label>
                    <input
                      id="report-securityQuestion"
                      type="text"
                      name="securityQuestion"
                      value={formData.securityQuestion}
                      onChange={handleInputChange}
                      placeholder="e.g., What is the lock screen wallpaper?"
                      className="ui-field"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                      For found items, ask a question only the owner can answer. Discuss it in chat
                      before returning the item.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 mt-10 pt-6 border-t border-gray-100 dark:border-slate-700">
              <button
                type="button"
                onClick={() => goToStep(currentStep - 1)}
                disabled={isSubmitting}
                className="ui-secondary shrink-0 px-3"
              >
                <ChevronLeft className="h-4 w-4 shrink-0" />
                {t('report.back')}
              </button>

              {/* Separate keys prevent the same click from activating the new submit button. */}
              {currentStep < 4 ? (
                <button
                  key="next-step"
                  type="button"
                  onClick={nextStep}
                  className="ui-primary px-3"
                >
                  {t('report.next')}
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>
              ) : (
                <button
                  key="publish-report"
                  type="submit"
                  disabled={isSubmitting}
                  className="ui-primary px-3"
                >
                  {isSubmitting ? t('report.publishing') : t('report.publish')}
                </button>
              )}
            </div>
          )}
        </form>
      </motion.div>
    </>
  );
};

export default PostItemPage;
