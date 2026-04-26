'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Mail, Phone, Building2, MapPin, Edit2, Trash2 } from 'lucide-react';
import { customersApi } from '@/lib/api';
import { formatDate, getStatusLabel } from '@/lib/utils';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function CustomerDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await customersApi.getById(parseInt(id as string));
        setCustomer(res.data.data);
      } catch { router.push('/customers'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id, router]);

  if (loading) return <div className="card p-6 h-64 animate-pulse bg-surface-100" />;
  if (!customer) return null;

  return (
    <div className="space-y-6">
      <button onClick={() => router.push('/customers')}
              className="flex items-center gap-1 text-sm text-surface-500 hover:text-brand-500 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Customers
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-1">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600
                            flex items-center justify-center text-white text-xl font-bold">
              {customer.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-xl font-bold text-surface-900">{customer.name}</h1>
              <span className={`status-pill mt-1 ${customer.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' :
                customer.status === 'LEAD' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                {getStatusLabel(customer.status)}
              </span>
            </div>
          </div>
          <div className="space-y-3 text-sm">
            {customer.company && (
              <div className="flex items-center gap-3 text-surface-600">
                <Building2 className="w-4 h-4 text-surface-400" /> {customer.company}
              </div>
            )}
            {customer.email && (
              <div className="flex items-center gap-3 text-surface-600">
                <Mail className="w-4 h-4 text-surface-400" /> {customer.email}
              </div>
            )}
            {customer.phone && (
              <div className="flex items-center gap-3 text-surface-600">
                <Phone className="w-4 h-4 text-surface-400" /> {customer.phone}
              </div>
            )}
            {customer.address && (
              <div className="flex items-start gap-3 text-surface-600">
                <MapPin className="w-4 h-4 text-surface-400 mt-0.5" /> {customer.address}
              </div>
            )}
          </div>
          {customer.notes && (
            <div className="mt-6 pt-4 border-t border-surface-100">
              <h3 className="text-sm font-semibold text-surface-700 mb-2">Notes</h3>
              <p className="text-sm text-surface-600 whitespace-pre-wrap">{customer.notes}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 card p-6">
          <h2 className="text-lg font-semibold text-surface-900 mb-4">
            Projects ({customer.projects?.length || 0})
          </h2>
          {customer.projects?.length > 0 ? (
            <div className="space-y-3">
              {customer.projects.map((p: any) => (
                <Link key={p.id} href={`/projects/${p.id}`}>
                  <div className="p-4 rounded-lg border border-surface-100 hover:border-brand-200
                                  hover:bg-surface-50 transition-all group cursor-pointer">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-surface-900 group-hover:text-brand-500 transition-colors">{p.name}</p>
                      <span className={`status-pill ${p.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' :
                        p.status === 'IN_PROGRESS' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'}`}>
                        {getStatusLabel(p.status)}
                      </span>
                    </div>
                    <p className="text-xs text-surface-500 mt-1">
                      {p._count?.members || 0} members · {p._count?.documents || 0} documents
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-center text-surface-400 py-8">No projects linked to this customer.</p>
          )}
        </div>
      </div>
    </div>
  );
}
