'use client';

import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Image, File, Trash2, Download, Search } from 'lucide-react';
import { documentsApi } from '@/lib/api';
import { formatDate, formatFileSize } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { fetchDocs(); }, [search]);

  const fetchDocs = async () => {
    try {
      const params: any = { pageSize: '100' };
      if (search) params.search = search;
      const res = await documentsApi.getAll(params);
      setDocuments(res.data.data);
    } catch {} finally { setLoading(false); }
  };

  const handleUpload = async (files: FileList) => {
    setUploading(true);
    for (const file of Array.from(files)) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('name', file.name);
        await documentsApi.upload(formData);
        toast.success(`Uploaded: ${file.name}`);
      } catch (error: any) {
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    setUploading(false);
    fetchDocs();
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await documentsApi.delete(id);
      toast.success('Document deleted');
      fetchDocs();
    } catch { toast.error('Failed to delete'); }
  };

  const handleDownload = async (id: number, name: string) => {
    try {
      const res = await documentsApi.download(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch { toast.error('Download failed'); }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <Image className="w-5 h-5 text-pink-500" />;
    if (mimeType.includes('pdf')) return <FileText className="w-5 h-5 text-red-500" />;
    return <File className="w-5 h-5 text-brand-500" />;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Documents</h1>
        <p className="text-surface-500 text-sm mt-1">{documents.length} files</p>
      </div>

      {/* Upload Dropzone */}
      <div
        className={`card p-8 border-2 border-dashed text-center cursor-pointer
                    transition-all duration-200 ${dragOver
          ? 'border-brand-500 bg-brand-50' : 'border-surface-300 hover:border-brand-400'}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files); }}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className={`w-10 h-10 mx-auto mb-3 ${dragOver ? 'text-brand-500' : 'text-surface-400'}`} />
        <p className="text-sm font-medium text-surface-700">
          {uploading ? 'Uploading...' : 'Drop files here or click to upload'}
        </p>
        <p className="text-xs text-surface-400 mt-1">PDF, Images, Office documents up to 10MB</p>
        <input ref={fileInputRef} type="file" multiple className="hidden"
               onChange={(e) => e.target.files && handleUpload(e.target.files)} />
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
        <input type="text" placeholder="Search documents..." className="input pl-10"
               value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Documents List */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
        <table className="data-table">
          <thead><tr><th>Document</th><th>Project</th><th>Size</th><th>Uploaded By</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            {documents.map((doc) => (
              <tr key={doc.id}>
                <td>
                  <div className="flex items-center gap-3">
                    {getFileIcon(doc.mimeType)}
                    <span className="font-medium text-surface-900">{doc.name}</span>
                  </div>
                </td>
                <td className="text-surface-600">{doc.project?.name || '—'}</td>
                <td className="text-surface-500 text-sm">{formatFileSize(doc.fileSize)}</td>
                <td className="text-surface-600 text-sm">{doc.uploadedBy?.firstName} {doc.uploadedBy?.lastName}</td>
                <td className="text-surface-500 text-sm">{formatDate(doc.createdAt)}</td>
                <td>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleDownload(doc.id, doc.name)}
                            className="p-1.5 rounded-lg hover:bg-surface-100 text-surface-500 hover:text-brand-500 transition-colors">
                      <Download className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(doc.id, doc.name)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-surface-500 hover:text-danger transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {documents.length === 0 && !loading && (
              <tr><td colSpan={6} className="text-center py-12 text-surface-400">No documents yet. Upload your first file!</td></tr>
            )}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
