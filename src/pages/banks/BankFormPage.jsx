import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  TextField,
  Button,
  Card,
  CircularProgress,
  Switch,
  FormControlLabel,
  InputAdornment,
} from '@mui/material';
import {
  Landmark,
  Save,
  ArrowLeft,
  Image as ImageIcon,
  Search,
  Check,
  Globe,
  Sparkles,
} from 'lucide-react';
import { bankService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import AlertBanner from '../../components/common/AlertBanner';

const STANDARD_IFSC = {
  hdfc: 'HDFC0',
  sbi: 'SBIN0',
  state: 'SBIN0',
  icici: 'ICIC0',
  axis: 'UTIB0',
  kotak: 'KKBK0',
  pnb: 'PUNB0',
  punjab: 'PUNB0',
  baroda: 'BARB0',
  bob: 'BARB0',
  canara: 'CNRB0',
  union: 'UBIN0',
  indusind: 'INDB0',
  yes: 'YESB0',
  idfc: 'IDFB0',
  federal: 'FDRL0',
  paytm: 'PYTM0',
};

export const BankFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    logoUrl: '',
    ifscPrefix: '',
    displayOrder: 0,
    isPopular: false,
    isActive: true,
  });

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [logoLoadError, setLogoLoadError] = useState(false);

  // Brandfetch Live Logo Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchingLogos, setSearchingLogos] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedBrandId, setSelectedBrandId] = useState('');

  useEffect(() => {
    if (isEdit) {
      const fetchBank = async () => {
        try {
          setLoading(true);
          const data = await bankService.getBankById(id);
          setFormData({
            name: data.name || '',
            code: data.code || '',
            logoUrl: data.logoUrl || '',
            ifscPrefix: data.ifscPrefix || '',
            displayOrder: data.displayOrder ?? 0,
            isPopular: Boolean(data.isPopular),
            isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
          });
        } catch (err) {
          setError(err.message || 'Failed to fetch bank details');
        } finally {
          setLoading(false);
        }
      };
      fetchBank();
    }
  }, [id, isEdit]);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    if (field === 'logoUrl') {
      setLogoLoadError(false);
      setSelectedBrandId('');
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearchLogos = async (e) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    try {
      setSearchingLogos(true);
      setError('');
      setHasSearched(true);
      const results = await bankService.searchLogos(q);
      setSearchResults(Array.isArray(results) ? results : []);
    } catch (err) {
      setError(err.message || 'Failed to search logos via Brandfetch');
      setSearchResults([]);
    } finally {
      setSearchingLogos(false);
    }
  };

  const handleSelectBrand = (brand) => {
    setSelectedBrandId(brand.brandId);
    setLogoLoadError(false);

    const brandName = brand.name || '';
    const domain = (brand.domain || '').toLowerCase();
    const lowerName = brandName.toLowerCase();

    let matchedIfsc = '';
    for (const [key, prefix] of Object.entries(STANDARD_IFSC)) {
      if (lowerName.includes(key) || domain.includes(key)) {
        matchedIfsc = prefix;
        break;
      }
    }

    let suggestedCode = formData.code;
    if (!suggestedCode) {
      if (matchedIfsc) {
        suggestedCode = matchedIfsc.slice(0, 4);
      } else {
        const domainPrefix = domain.split('.')[0] || '';
        suggestedCode = domainPrefix
          ? domainPrefix.slice(0, 6).toUpperCase()
          : brandName.replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase();
      }
    }

    setFormData((prev) => ({
      ...prev,
      name: isEdit && prev.name ? prev.name : (brandName || prev.name),
      logoUrl: brand.iconUrl || prev.logoUrl,
      code: suggestedCode || prev.code,
      ifscPrefix: prev.ifscPrefix || matchedIfsc,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        logoUrl: formData.logoUrl.trim(),
        ifscPrefix: formData.ifscPrefix.trim().toUpperCase(),
        displayOrder: Number(formData.displayOrder) || 0,
        isPopular: Boolean(formData.isPopular),
        isActive: Boolean(formData.isActive),
      };

      if (!payload.name) throw new Error('Bank name is required');
      if (!payload.code) throw new Error('Bank code is required');

      if (isEdit) {
        await bankService.updateBank(id, payload);
        setSuccess('Bank updated successfully!');
      } else {
        await bankService.createBank(payload);
        setSuccess('Supported bank created successfully!');
      }

      setTimeout(() => navigate('/banks'), 900);
    } catch (err) {
      setError(err.message || 'Failed to save bank');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title={isEdit ? `Edit Bank — ${formData.name || 'Bank'}` : 'Add Supported Bank'}
        subtitle="Search official logos from Brandfetch, select instantly, and save to database"
        backUrl="/banks"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Supported Banks', path: '/banks' },
          { label: isEdit ? 'Edit' : 'Create' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      {loading ? (
        <div className="flex justify-center p-12">
          <CircularProgress />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Brandfetch Logo Search Card */}
          <Card className="border border-blue-200/80 bg-gradient-to-r from-blue-50/50 via-white to-indigo-50/30 shadow-xs rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={18} className="text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">
                Search Bank Logo from Brandfetch
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Type any bank or company name (e.g. <strong>HDFC, SBI, ICICI, Axis, Kotak, Paytm, PhonePe</strong>) to search and pick its verified logo directly.
            </p>

            <form onSubmit={handleSearchLogos} className="flex gap-2">
              <TextField
                placeholder="Search bank name or domain (e.g. hdfc, sbi, icici, axis)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                size="small"
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={18} className="text-slate-400" />
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={searchingLogos || !searchQuery.trim()}
                startIcon={searchingLogos ? <CircularProgress size={16} color="inherit" /> : <Search size={16} />}
                sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 3, whiteSpace: 'nowrap' }}
              >
                {searchingLogos ? 'Searching...' : 'Search Logo'}
              </Button>
            </form>

            {/* Results Grid */}
            {searchingLogos && (
              <div className="flex items-center justify-center py-8 gap-2 text-sm text-slate-500">
                <CircularProgress size={20} />
                <span>Searching Brandfetch API...</span>
              </div>
            )}

            {!searchingLogos && hasSearched && searchResults.length === 0 && (
              <div className="py-6 text-center text-sm text-slate-400">
                No matching logos found for &quot;{searchQuery}&quot;. You can still manually enter the logo URL below.
              </div>
            )}

            {!searchingLogos && searchResults.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-600 mb-3 uppercase tracking-wider">
                  Select a Logo to Apply ({searchResults.length} found):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {searchResults.map((brand) => {
                    const isSelected = selectedBrandId === brand.brandId || formData.logoUrl === brand.iconUrl;
                    return (
                      <div
                        key={brand.brandId}
                        onClick={() => handleSelectBrand(brand)}
                        className={`cursor-pointer p-3 rounded-xl border transition-all flex items-center gap-3 ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/70 shadow-sm ring-2 ring-blue-500/20'
                            : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50/80 shadow-xs'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center p-1 overflow-hidden shrink-0">
                          <img
                            src={brand.iconUrl}
                            alt={brand.name}
                            className="w-full h-full object-contain"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {brand.name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate flex items-center gap-1">
                            <Globe size={10} />
                            {brand.domain}
                          </p>
                        </div>
                        {isSelected ? (
                          <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                            <Check size={14} />
                          </div>
                        ) : (
                          <span className="text-[11px] font-bold text-blue-600 shrink-0">
                            Select
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </Card>

          {/* Form and Preview Layout */}
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Form Fields Column */}
              <div className="md:col-span-2 space-y-6">
                <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
                  <h3 className="text-base font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
                    <Landmark size={18} className="text-blue-600" />
                    Bank Identification & Rules
                  </h3>

                  <div className="space-y-4">
                    <TextField
                      label="Bank Full Name *"
                      placeholder="e.g. HDFC Bank, State Bank of India"
                      fullWidth
                      value={formData.name}
                      onChange={handleChange('name')}
                      required
                      helperText="Name visible in mobile dropdown"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField
                        label="Bank Code *"
                        placeholder="e.g. HDFC, SBIN, ICIC"
                        fullWidth
                        value={formData.code}
                        onChange={handleChange('code')}
                        required
                        inputProps={{ style: { textTransform: 'uppercase' } }}
                        helperText="Unique uppercase bank code"
                      />

                      <TextField
                        label="IFSC Prefix (Optional)"
                        placeholder="e.g. HDFC0, SBIN0"
                        fullWidth
                        value={formData.ifscPrefix}
                        onChange={handleChange('ifscPrefix')}
                        inputProps={{ style: { textTransform: 'uppercase' } }}
                        helperText="First 5 characters of IFSC"
                      />
                    </div>

                    <TextField
                      label="Bank Logo Image URL"
                      placeholder="https://... (PNG or WebP URL from Brandfetch)"
                      fullWidth
                      value={formData.logoUrl}
                      onChange={handleChange('logoUrl')}
                      helperText="Auto-filled when selecting a logo above, or enter manually."
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <TextField
                        label="Display Sort Order"
                        type="number"
                        fullWidth
                        value={formData.displayOrder}
                        onChange={handleChange('displayOrder')}
                        helperText="Lower numbers appear first (e.g. 1, 2, 3)"
                      />
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.isPopular}
                          onChange={handleChange('isPopular')}
                          color="primary"
                        />
                      }
                      label={
                        <div>
                          <span className="text-sm font-bold text-slate-800">Popular Choice</span>
                          <p className="text-xs text-slate-500">Pinned to top of selection list</p>
                        </div>
                      }
                    />

                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.isActive}
                          onChange={handleChange('isActive')}
                          color="primary"
                        />
                      }
                      label={
                        <div>
                          <span className="text-sm font-bold text-slate-800">Active & Available</span>
                          <p className="text-xs text-slate-500">Visible to borrowers on mobile app</p>
                        </div>
                      }
                    />
                  </div>
                </Card>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3">
                  <Button
                    variant="outlined"
                    color="inherit"
                    onClick={() => navigate('/banks')}
                    disabled={submitting}
                    sx={{ borderRadius: '12px', fontWeight: 600 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <Save size={18} />}
                    disabled={submitting}
                    sx={{ borderRadius: '12px', fontWeight: 700, px: 3 }}
                  >
                    {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Bank'}
                  </Button>
                </div>
              </div>

              {/* Live Preview Column */}
              <div className="space-y-4">
                <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-5 sticky top-20">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Mobile App Live Preview
                  </h4>

                  {/* Dropdown item preview */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 mb-4">
                    <span className="text-[11px] font-semibold text-slate-400 block mb-2">Dropdown Item:</span>
                    <div className="flex items-center gap-3 bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center p-1 overflow-hidden shrink-0">
                        {formData.logoUrl && !logoLoadError ? (
                          <img
                            src={formData.logoUrl}
                            alt="preview"
                            className="w-full h-full object-contain"
                            onError={() => setLogoLoadError(true)}
                          />
                        ) : (
                          <Landmark size={18} className="text-emerald-700" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {formData.name || 'Bank Name'}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {formData.code || 'CODE'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Verified Card Header preview */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-[11px] font-semibold text-slate-400 block mb-2">Verified Card Icon:</span>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center p-2 overflow-hidden shadow-xs shrink-0">
                        {formData.logoUrl && !logoLoadError ? (
                          <img
                            src={formData.logoUrl}
                            alt="preview"
                            className="w-full h-full object-contain"
                            onError={() => setLogoLoadError(true)}
                          />
                        ) : (
                          <Landmark size={24} className="text-emerald-700" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">
                          {formData.name || 'Bank Name'}
                        </p>
                        <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                          ● Verified & Active
                        </span>
                      </div>
                    </div>
                  </div>

                  {logoLoadError && formData.logoUrl && (
                    <p className="text-[11px] text-amber-600 mt-2 font-medium">
                      ⚠️ The image URL could not be loaded. Please ensure the link is direct and publicly accessible.
                    </p>
                  )}
                </Card>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default BankFormPage;
