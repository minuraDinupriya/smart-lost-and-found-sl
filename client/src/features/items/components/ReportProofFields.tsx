import type { useOwnershipProofs } from '../hooks/useOwnershipProofs';

export default function ReportProofFields({
  ownershipProofs, setOwnershipProofs, newProofType, setNewProofType,
  newCustomLabel, setNewCustomLabel, newProofValue, setNewProofValue, handleAddProof,
}: ReturnType<typeof useOwnershipProofs>) {
  return (
    <div className="space-y-4 pt-6 border-t border-gray-100 dark:border-slate-700">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 border-l-4 border-brand-700 pl-3">
          Private ownership details
        </h3>
        <span className="text-xs text-gray-600 font-semibold bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded-md dark:text-slate-400">
          Only visible to you
        </span>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Add private ownership details (e.g. serial numbers, IMEIs, receipts, or unique
        physical marks). These details are stored securely and{' '}
        <strong>never shown to the public or finder</strong>. They are only used to
        verify your ownership when claiming.
      </p>

      {/* List of currently added proofs */}
      {ownershipProofs.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {ownershipProofs.map((proof, index) => (
            <div
              key={index}
              className="flex justify-between items-center p-3 bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded-xl"
            >
              <div>
                <div className="text-[10px] uppercase font-bold text-gray-400 dark:text-slate-400">
                  {proof.proofType === 'custom'
                    ? `Custom: ${proof.customLabel}`
                    : proof.proofType}
                </div>
                <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 truncate max-w-[200px]">
                  {proof.proofValue}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOwnershipProofs((prev) => prev.filter((_, i) => i !== index))
                }
                className="text-red-500 hover:text-red-700 text-xs font-semibold px-2 py-1 bg-red-50 rounded-lg hover:bg-red-100 transition-colors dark:text-red-300 dark:bg-red-900/25"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Form to add a new proof */}
      <div className="bg-gray-50 dark:bg-slate-900/50 border border-dashed border-gray-200 dark:border-slate-600 rounded-2xl p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="report-8"
              className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1"
            >
              Proof Type
            </label>
            <select
              id="report-8"
              value={newProofType}
              onChange={(e) => {
                setNewProofType(e.target.value);
                if (e.target.value !== 'custom') setNewCustomLabel('');
              }}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-brand-700/20 focus:border-brand-700 outline-none"
            >
              <option value="serialNumber">Serial Number</option>
              <option value="imei">IMEI Number</option>
              <option value="productId">Product ID / Code</option>
              <option value="receiptRef">Receipt / Invoice Reference</option>
              <option value="physicalMark">Unique Physical Mark / Scratch</option>
              <option value="specialFeature">Special Feature / Modification</option>
              <option value="engraving">Engraving / Text</option>
              <option value="custom">Custom ID Detail</option>
            </select>
          </div>
          {newProofType === 'custom' && (
            <div>
              <label
                htmlFor="report-9"
                className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1"
              >
                Custom Label Name
              </label>
              <input
                id="report-9"
                type="text"
                value={newCustomLabel}
                onChange={(e) => setNewCustomLabel(e.target.value)}
                placeholder="e.g. Frame Number, Keyring details"
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-brand-700/20 focus:border-brand-700 outline-none"
              />
            </div>
          )}
        </div>
        <div>
          <label
            htmlFor="report-10"
            className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1"
          >
            Proof Description/Value
          </label>
          <textarea
            id="report-10"
            rows={2}
            value={newProofValue}
            onChange={(e) => setNewProofValue(e.target.value)}
            placeholder="Enter exact serial/code value, or a detailed description of the mark..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-brand-700/20 focus:border-brand-700 outline-none resize-none"
          />
        </div>
        <button
          type="button"
          onClick={handleAddProof}
          className="w-full bg-gray-800 text-white text-xs font-bold py-2 rounded-xl hover:bg-gray-700 transition"
        >
          Add Proof Detail
        </button>
      </div>
    </div>
  );
}
