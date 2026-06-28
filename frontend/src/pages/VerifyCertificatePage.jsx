import { useState } from 'react';
import { certificateAPI } from '../services/api';
import { formatDate } from '../utils/helpers';

const VerifyCertificatePage = () => {
  const [number, setNumber] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await certificateAPI.verify(number);
      setResult(data);
    } catch {
      setResult({ valid: false, message: 'Verification failed' });
    }
    setLoading(false);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-center mb-2">Verify Certificate</h1>
      <p className="text-center text-gray-500 mb-8">Enter certificate number to verify authenticity</p>

      <form onSubmit={handleVerify} className="card space-y-4">
        <input
          className="input-field"
          placeholder="Certificate Number (e.g., SC-20240614-ABC123)"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          required
        />
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Verifying...' : 'Verify'}
        </button>
      </form>

      {result && (
        <div className={`card mt-6 ${result.valid ? 'border-green-500 border-2' : 'border-red-500 border-2'}`}>
          {result.valid ? (
            <>
              <div className="text-green-600 font-bold text-lg mb-4">✓ Valid Certificate</div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-gray-500">Volunteer</dt><dd>{result.certificate.volunteerName}</dd></div>
                <div className="flex justify-between"><dt className="text-gray-500">Campaign</dt><dd>{result.certificate.campaignName}</dd></div>
                <div className="flex justify-between"><dt className="text-gray-500">Completed</dt><dd>{formatDate(result.certificate.completionDate)}</dd></div>
                <div className="flex justify-between"><dt className="text-gray-500">Certificate No.</dt><dd>{result.certificate.certificateNumber}</dd></div>
              </dl>
            </>
          ) : (
            <div className="text-red-600 font-bold">✗ {result.message || 'Invalid Certificate'}</div>
          )}
        </div>
      )}
    </div>
  );
};

export default VerifyCertificatePage;
