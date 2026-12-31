import { useTranslation } from 'react-i18next';

interface Props {
  formData: Record<'title' | 'description' | 'category' | 'brand' | 'model' | 'color' | 'date', string>;
  handleInputChange: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
}

export default function ReportDetails({ formData, handleInputChange }: Props) {
  const { t } = useTranslation();
  return (
    <div className="space-y-4 pt-6 border-t border-gray-100 dark:border-slate-700">
      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 border-l-4 border-brand-700 pl-3">
        {t('report.details')}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="report-category"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
          >
            {t('report.category')}
          </label>
          <select
            id="report-category"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            className="ui-field"
          >
            {['Electronics', 'Documents', 'Keys', 'Bags', 'Wallets', 'Pets', 'Others'].map((category) => (
              <option key={category} value={category}>{t(`categories.${category}`)}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label
          htmlFor="report-title"
          className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
        >
          {t('report.title')}
        </label>
        <input
          id="report-title"
          required
          type="text"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          placeholder="e.g., iPhone 13 Pro Max - Black"
          className="ui-field"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="report-color"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
          >
            {t('report.color')}
          </label>
          <input
            id="report-color"
            type="text"
            name="color"
            value={formData.color}
            onChange={handleInputChange}
            placeholder="e.g., Black, Navy Blue"
            className="ui-field"
          />
        </div>
        <div>
          <label
            htmlFor="report-brand"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
          >
            {t('report.brand')}
          </label>
          <input
            id="report-brand"
            type="text"
            name="brand"
            value={formData.brand}
            onChange={handleInputChange}
            placeholder="e.g., Samsung, Apple"
            className="ui-field"
          />
        </div>
        <div>
          <label
            htmlFor="report-model"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
          >
            {t('report.model')}
          </label>
          <input
            id="report-model"
            type="text"
            name="model"
            value={formData.model}
            onChange={handleInputChange}
            placeholder="e.g., Galaxy A52"
            className="ui-field"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="report-description"
          className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
        >
          {t('report.description')}
        </label>
        <textarea
          id="report-description"
          required
          rows={4}
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          placeholder="Provide details like colors, specific marks, or brands..."
          className="ui-field"
        ></textarea>
      </div>
      <div>
        <label
          htmlFor="report-date"
          className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
        >
          {t('report.date')}
        </label>
        <input
          id="report-date"
          required
          type="date"
          name="date"
          value={formData.date}
          onChange={handleInputChange}
          className="ui-field"
        />
      </div>
    </div>
  );
}
