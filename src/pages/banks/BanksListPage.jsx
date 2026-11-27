import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Landmark,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle,
  XCircle,
  Star,
  ExternalLink,
  Sparkles,
  Check,
  Globe,
  Save,
  RefreshCw,
} from 'lucide-react';
import {
  Card,
  Button,
  TextField,
  InputAdornment,
  Switch,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  FormControlLabel,
} from '@mui/material';
import { bankService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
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

export const BanksListPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'list';

  // Active Tab: 'list' | 'search' | 'manual'
  const [activeTab, setActiveTab] = useState(initialTab);

  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Delete State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [bankToDelete, setBankToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Brandfetch Logo Search States
  const [brandSearchQuery, setBrandSearchQuery] = useState('');
  const [searchingLogos, setSearchingLogos] = useState(false);
  const [brandResults, setBrandResults] = useState([]);
  const [hasSearchedBrands, setHasSearchedBrands] = useState(false);

  // Selected Brand for Instant Adding
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [customForm, setCustomForm] = useState({
    name: '',
    code: '',
    logoUrl: '',
    ifscPrefix: '',
    displayOrder: 0,
    isPopular: false,
    isActive: true,
  });
  const [savingBrand, setSavingBrand] = useState(false);

  const fetchBanks = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await bankService.getBanks();
      setBanks(res || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch banks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'list' ? {} : { tab });
  };

  const handleToggleStatus = async (bank) => {
    try {
      const updated = await bankService.updateBank(bank.id, {
        isActive: !bank.isActive,
      });
      setBanks((prev) => prev.map((b) => (b.id === bank.id ? updated : b)));
    } catch (err) {
      setError(err.message || 'Failed to update bank status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!bankToDelete) return;
    try {
      setDeleting(true);
      await bankService.deleteBank(bankToDelete.id);
      setBanks((prev) => prev.filter((b) => b.id !== bankToDelete.id));
      setSuccess(`Bank "${bankToDelete.name}" deleted successfully.`);
      setDeleteDialogOpen(false);
      setBankToDelete(null);
    } catch (err) {
      setError(err.message || 'Failed to delete bank');
    } finally {
      setDeleting(false);
    }
  };

  // Search Brandfetch Logos
  const handleSearchBrandfetch = async (e) => {
    if (e) e.preventDefault();
    const q = brandSearchQuery.trim();
    if (!q) return;

    try {
      setSearchingLogos(true);
      setError('');
      setHasSearchedBrands(true);
      const results = await bankService.searchLogos(q);
      setBrandResults(Array.isArray(results) ? results : []);
    } catch (err) {
      setError(err.message || 'Failed to search logos via Brandfetch');
      setBrandResults([]);
    } finally {
      setSearchingLogos(false);
    }
  };

  // Select a brand from Brandfetch results
  const handleSelectBrand = (brand) => {
    setSelectedBrand(brand);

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

    let code = '';
    if (matchedIfsc) {
      code = matchedIfsc.slice(0, 4);
    } else {
      const domainPrefix = domain.split('.')[0] || '';
      code = domainPrefix
        ? domainPrefix.slice(0, 6).toUpperCase()
        : brandName.replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase();
    }

    setCustomForm({
      name: brandName,
      code: code,
      logoUrl: brand.iconUrl || '',
      ifscPrefix: matchedIfsc,
      displayOrder: 0,
      isPopular: false,
      isActive: true,
    });
  };

  // Save selected brand to Database
  const handleSaveBrandToDb = async (e) => {
    if (e) e.preventDefault();
    if (!customForm.name.trim()) {
      setError('Bank name is required');
      return;
    }
    if (!customForm.code.trim()) {
      setError('Bank code is required');
      return;
    }

    try {
      setSavingBrand(true);
      setError('');
      setSuccess('');
      const created = await bankService.createBank({
        name: customForm.name.trim(),
        code: customForm.code.trim().toUpperCase(),
        logoUrl: customForm.logoUrl.trim(),
        ifscPrefix: customForm.ifscPrefix.trim().toUpperCase(),
        displayOrder: Number(customForm.displayOrder) || 0,
        isPopular: Boolean(customForm.isPopular),
        isActive: Boolean(customForm.isActive),
      });

      setSuccess(`Bank "${created.name}" created and saved to database successfully!`);
      setSelectedBrand(null);
      setCustomForm({
        name: '',
        code: '',
        logoUrl: '',
        ifscPrefix: '',
        displayOrder: 0,
        isPopular: false,
        isActive: true,
      });

      // Refresh list and switch to list tab
      await fetchBanks();
      setActiveTab('list');
    } catch (err) {
      setError(err.message || 'Failed to save bank');
    } finally {
      setSavingBrand(false);
    }
  };

  const filteredBanks = banks.filter((b) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.name?.toLowerCase().includes(q) ||
      b.code?.toLowerCase().includes(q) ||
      b.ifscPrefix?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Supported Master Banks & Logos"
        subtitle="Manage available banks in database, search official logos via Brandfetch API, and configure app rules"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Supported Banks' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      {/* Navigation Tabs Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/90 pb-3">
        <button
          type="button"
          onClick={() => handleTabChange('list')}
          className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'list'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-600/20'
              : 'text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Landmark size={18} />
          All Supported Banks
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-extrabold ${
              activeTab === 'list' ? 'bg-blue-500/50 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {banks.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('search')}
          className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'search'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-600/20'
              : 'text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Sparkles
            size={18}
            className={activeTab === 'search' ? 'text-amber-300' : 'text-blue-600'}
          />
          Logo Search & Instant Selection
          <span className="text-[10px] uppercase tracking-wider font-extrabold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
            Brandfetch API
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('manual')}
          className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'manual'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-600/20'
              : 'text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Plus size={18} />
          Manual Add Bank
        </button>
      </div>

      {/* ────────────────────────────────────────────────────────────────────────── */}
      {/* TAB 1: ALL SUPPORTED BANKS LIST                                           */}
      {/* ────────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'list' && (
        <div className="space-y-6">
          {/* Search & Stats Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <TextField
              placeholder="Search banks by name, code or IFSC prefix..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              sx={{ width: { xs: '100%', sm: 360 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} className="text-slate-400" />
                  </InputAdornment>
                ),
              }}
            />

            <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
              <span className="px-2.5 py-1 bg-slate-100 rounded-lg">
                Total: <strong className="text-slate-800">{banks.length}</strong>
              </span>
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg">
                Active: <strong className="text-emerald-800">{banks.filter((b) => b.isActive).length}</strong>
              </span>
              <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg">
                Popular: <strong className="text-amber-800">{banks.filter((b) => b.isPopular).length}</strong>
              </span>
              <Button
                variant="outlined"
                size="small"
                startIcon={<RefreshCw size={14} />}
                onClick={fetchBanks}
                sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
              >
                Refresh
              </Button>
            </div>
          </div>

          {loading ? (
            <LoadingScreen message="Loading supported banks..." />
          ) : filteredBanks.length === 0 ? (
            <Card className="p-12 text-center border border-slate-200/80 rounded-2xl">
              <Landmark size={44} className="mx-auto text-slate-300 mb-3" />
              <h3 className="text-base font-bold text-slate-700">No Banks Found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {search
                  ? 'No banks matched your search query.'
                  : 'Click "Logo Search & Instant Selection" tab above to search and add banks instantly.'}
              </p>
              <div className="mt-4">
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<Sparkles size={16} />}
                  onClick={() => handleTabChange('search')}
                  sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700 }}
                >
                  Search & Add Logo
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredBanks.map((bank) => (
                <Card
                  key={bank.id}
                  className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-5 hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        {/* Bank Logo / Icon */}
                        <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-2 overflow-hidden shrink-0">
                          {bank.logoUrl ? (
                            <img
                              src={bank.logoUrl}
                              alt={bank.name}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement.innerHTML =
                                  '<span class="text-slate-400 font-bold text-xs uppercase">' +
                                  (bank.code || 'BNK') +
                                  '</span>';
                              }}
                            />
                          ) : (
                            <Landmark size={24} className="text-slate-400" />
                          )}
                        </div>

                        <div>
                          <h4 className="text-base font-bold text-slate-900 leading-snug">
                            {bank.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-mono text-[11px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md uppercase">
                              {bank.code}
                            </span>
                            {bank.ifscPrefix && (
                              <span className="font-mono text-[11px] text-slate-400 font-medium">
                                IFSC: {bank.ifscPrefix}*
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <Switch
                        checked={Boolean(bank.isActive)}
                        onChange={() => handleToggleStatus(bank)}
                        color="primary"
                        size="small"
                      />
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                      {bank.isPopular && (
                        <Chip
                          icon={<Star size={12} className="text-amber-500 fill-amber-500" />}
                          label="Popular Choice"
                          size="small"
                          sx={{
                            backgroundColor: '#FEF3C7',
                            color: '#92400E',
                            fontWeight: 700,
                            fontSize: '10.5px',
                            height: '24px',
                          }}
                        />
                      )}
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          bank.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {bank.isActive ? 'Active on App' : 'Disabled'}
                      </span>
                      {bank.displayOrder > 0 && (
                        <span className="text-[11px] text-slate-400 font-semibold ml-auto">
                          Sort #{bank.displayOrder}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons: Edit and Delete */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <Button
                      size="small"
                      variant="outlined"
                      color="inherit"
                      startIcon={<Edit2 size={14} />}
                      onClick={() => navigate(`/banks/${bank.id}/edit`)}
                      sx={{
                        borderRadius: '8px',
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '12px',
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<Trash2 size={14} />}
                      onClick={() => {
                        setBankToDelete(bank);
                        setDeleteDialogOpen(true);
                      }}
                      sx={{
                        borderRadius: '8px',
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '12px',
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────────── */}
      {/* TAB 2: LOGO SEARCH & INSTANT SELECTION (BRANDFETCH API)                   */}
      {/* ────────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'search' && (
        <div className="space-y-6">
          <Card className="border border-blue-200/90 bg-gradient-to-r from-blue-50/60 via-white to-indigo-50/40 shadow-xs rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={20} className="text-blue-600" />
              <h3 className="text-lg font-bold text-slate-900">
                Logo Search & Instant Selection (Brandfetch API)
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Search any bank, fintech, or corporation (e.g.{' '}
              <strong>HDFC, State Bank of India, ICICI, Axis, Kotak, Paytm, PhonePe, Canara, Google</strong>).
              Pick the verified logo, and click <strong>&quot;Save to Database&quot;</strong> to make it visible in the borrower mobile app immediately.
            </p>

            <form onSubmit={handleSearchBrandfetch} className="flex gap-2">
              <TextField
                placeholder="Search bank or company name (e.g. hdfc, sbi, icici, axis, kotak, paytm)..."
                value={brandSearchQuery}
                onChange={(e) => setBrandSearchQuery(e.target.value)}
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
                disabled={searchingLogos || !brandSearchQuery.trim()}
                startIcon={
                  searchingLogos ? <CircularProgress size={16} color="inherit" /> : <Search size={16} />
                }
                sx={{
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontWeight: 700,
                  px: 3.5,
                  whiteSpace: 'nowrap',
                }}
              >
                {searchingLogos ? 'Searching...' : 'Search Brandfetch'}
              </Button>
            </form>

            {searchingLogos && (
              <div className="flex items-center justify-center py-10 gap-2 text-sm text-slate-500">
                <CircularProgress size={22} />
                <span>Searching Brandfetch API...</span>
              </div>
            )}

            {!searchingLogos && hasSearchedBrands && brandResults.length === 0 && (
              <div className="py-8 text-center text-sm text-slate-400">
                No matching logos found for &quot;{brandSearchQuery}&quot;. Try searching with a domain (e.g.{' '}
                <code>hdfcbank.com</code>, <code>sbi.co.in</code>).
              </div>
            )}

            {!searchingLogos && brandResults.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700 mb-3 uppercase tracking-wider">
                  Brandfetch Search Results ({brandResults.length} found) — Click to Select:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  {brandResults.map((brand) => {
                    const isSelected = selectedBrand?.brandId === brand.brandId;
                    return (
                      <div
                        key={brand.brandId}
                        onClick={() => handleSelectBrand(brand)}
                        className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-center gap-3 ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/80 shadow-sm ring-2 ring-blue-500/30'
                            : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50/80 shadow-xs'
                        }`}
                      >
                        <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-1.5 overflow-hidden shrink-0 shadow-2xs">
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
                            <Globe size={11} />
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

          {/* If a brand is selected, show instant configuration card & Mobile App live preview */}
          {selectedBrand && (
            <Card className="border border-emerald-300/80 bg-white shadow-xs rounded-2xl p-6">
              <h4 className="text-base font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
                <CheckCircle size={18} className="text-emerald-600" />
                Configure & Save &quot;{customForm.name}&quot; to Database
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                  <TextField
                    label="Bank Name *"
                    fullWidth
                    size="small"
                    value={customForm.name}
                    onChange={(e) => setCustomForm({ ...customForm, name: e.target.value })}
                    required
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4  pt-5">
                    <TextField
                      label="Bank Code *"
                      fullWidth
                      size="small"
                      value={customForm.code}
                      onChange={(e) => setCustomForm({ ...customForm, code: e.target.value.toUpperCase() })}
                      required
                      inputProps={{ style: { textTransform: 'uppercase' } }}
                      helperText="Unique uppercase code (e.g. HDFC, SBIN)"
                    />

                    <TextField
                      label="IFSC Prefix"
                      fullWidth
                      size="small"
                      value={customForm.ifscPrefix}
                      onChange={(e) => setCustomForm({ ...customForm, ifscPrefix: e.target.value.toUpperCase() })}
                      inputProps={{ style: { textTransform: 'uppercase' } }}
                      helperText="First 5 characters of IFSC"
                    />
                  </div>

                  <TextField
                    label="Verified Logo URL"
                    fullWidth
                    size="small"
                    value={customForm.logoUrl}
                    onChange={(e) => setCustomForm({ ...customForm, logoUrl: e.target.value })}
                    helperText="Signed Brandfetch CDN logo link"
                  />

                  <div className="flex items-center gap-6 pt-2">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={customForm.isPopular}
                          onChange={(e) => setCustomForm({ ...customForm, isPopular: e.target.checked })}
                          color="primary"
                          size="small"
                        />
                      }
                      label={<span className="text-xs font-bold text-slate-700">Popular Choice</span>}
                    />

                    <FormControlLabel
                      control={
                        <Switch
                          checked={customForm.isActive}
                          onChange={(e) => setCustomForm({ ...customForm, isActive: e.target.checked })}
                          color="primary"
                          size="small"
                        />
                      }
                      label={<span className="text-xs font-bold text-slate-700">Active on App</span>}
                    />
                  </div>

                  <div className="pt-3">
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleSaveBrandToDb}
                      disabled={savingBrand}
                      startIcon={
                        savingBrand ? <CircularProgress size={16} color="inherit" /> : <Save size={18} />
                      }
                      sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 3.5 }}
                    >
                      {savingBrand ? 'Saving to Database...' : 'Save Bank to Database'}
                    </Button>
                  </div>
                </div>

                {/* Mobile Preview Column */}
                <div className="space-y-3">
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Mobile App Preview
                  </h5>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[11px] font-semibold text-slate-400 block mb-2">Dropdown Item:</span>
                    <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-slate-200 shadow-2xs">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center p-1 overflow-hidden shrink-0">
                        {customForm.logoUrl ? (
                          <img
                            src={customForm.logoUrl}
                            alt="preview"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <Landmark size={18} className="text-emerald-700" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {customForm.name || 'Bank Name'}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {customForm.code || 'CODE'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[11px] font-semibold text-slate-400 block mb-2">Verified Card:</span>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center p-2 overflow-hidden shadow-2xs shrink-0">
                        {customForm.logoUrl ? (
                          <img
                            src={customForm.logoUrl}
                            alt="preview"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <Landmark size={24} className="text-emerald-700" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-slate-900">
                          {customForm.name || 'Bank Name'}
                        </p>
                        <span className="text-[10px] font-semibold text-emerald-700">
                          ● Verified & Active
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────────── */}
      {/* TAB 3: MANUAL ADD BANK FORM                                               */}
      {/* ────────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'manual' && (
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6 max-w-2xl">
          <h3 className="text-base font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
            <Plus size={18} className="text-blue-600" />
            Manually Add Supported Bank
          </h3>

          <form onSubmit={handleSaveBrandToDb} className="space-y-4">
            <TextField
              label="Bank Full Name *"
              placeholder="e.g. Standard Chartered Bank"
              fullWidth
              size="small"
              value={customForm.name}
              onChange={(e) => setCustomForm({ ...customForm, name: e.target.value })}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="Bank Code *"
                placeholder="e.g. SCBL"
                fullWidth
                size="small"
                value={customForm.code}
                onChange={(e) => setCustomForm({ ...customForm, code: e.target.value.toUpperCase() })}
                required
                inputProps={{ style: { textTransform: 'uppercase' } }}
              />

              <TextField
                label="IFSC Prefix"
                placeholder="e.g. SCBL0"
                fullWidth
                size="small"
                value={customForm.ifscPrefix}
                onChange={(e) => setCustomForm({ ...customForm, ifscPrefix: e.target.value.toUpperCase() })}
                inputProps={{ style: { textTransform: 'uppercase' } }}
              />
            </div>

            <TextField
              label="Bank Logo Image URL"
              placeholder="https://... (PNG or WebP)"
              fullWidth
              size="small"
              value={customForm.logoUrl}
              onChange={(e) => setCustomForm({ ...customForm, logoUrl: e.target.value })}
            />

            <div className="flex items-center gap-6 pt-2">
              <FormControlLabel
                control={
                  <Switch
                    checked={customForm.isPopular}
                    onChange={(e) => setCustomForm({ ...customForm, isPopular: e.target.checked })}
                    color="primary"
                    size="small"
                  />
                }
                label={<span className="text-xs font-bold text-slate-700">Popular Choice</span>}
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={customForm.isActive}
                    onChange={(e) => setCustomForm({ ...customForm, isActive: e.target.checked })}
                    color="primary"
                    size="small"
                  />
                }
                label={<span className="text-xs font-bold text-slate-700">Active on App</span>}
              />
            </div>

            <div className="pt-3">
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={savingBrand}
                startIcon={
                  savingBrand ? <CircularProgress size={16} color="inherit" /> : <Save size={18} />
                }
                sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 3.5 }}
              >
                {savingBrand ? 'Saving...' : 'Save Bank to Database'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => !deleting && setDeleteDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: '16px', padding: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Delete Supported Bank?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete <strong>{bankToDelete?.name}</strong>? It will be immediately removed from the database and will no longer appear in the mobile app.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            disabled={deleting}
            color="inherit"
            sx={{ fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleting}
            sx={{ borderRadius: '10px', fontWeight: 700 }}
          >
            {deleting ? 'Deleting...' : 'Delete Bank'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default BanksListPage;
