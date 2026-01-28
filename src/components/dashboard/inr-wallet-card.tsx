"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { updateINRBalance } from "@/actions/wallet"
import useSWR from 'swr';
import { useINRBalance } from '@/hooks/useINRBalance';

interface INRWalletCardProps {
  isAdmin: boolean
}

/* ---------------- Client-only date formatter ---------------- */
function ClientDate({ dateString }: { dateString: string }) {
  const [formatted, setFormatted] = useState<string>("")

  useEffect(() => {
    if (dateString) {
      setFormatted(new Date(dateString).toLocaleString("en-GB"))
    }
  }, [dateString])

  return <>{formatted || "-"}</>
}

/* ---------------- Main component ---------------- */
export function INRWalletCard({ isAdmin }: INRWalletCardProps) {
  const { data, mutate, isLoading: swrLoading } = useINRBalance();
  const [editing, setEditing] = useState(false);
  const [delta, setDelta] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const inrBalance = data?.inrBalance ? Number(data.inrBalance) : 0;
  const inrUpdatedAt = data?.inrUpdatedAt || '';

  const handleSave = async () => {
    setLoading(true);
    const res = await updateINRBalance(delta);
    setLoading(false);
    if (res.success) {
      setEditing(false);
      setDelta(0);
      mutate(); // re-fetch the latest balance
    } else {
      alert(res.error || "Failed to update INR balance");
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-6 mb-4 flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-2xl font-bold">₹</span>
        <span className="text-lg font-semibold">Indian Balance</span>
        <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
          Manual Balance
        </span>
      </div>

      <div className="text-3xl font-extrabold text-gray-900 mt-2">
        {swrLoading ? 'Loading...' : `₹ ${inrBalance}`}
      </div>

      <div className="text-xs text-gray-500 mt-1">Managed by admin</div>

      <div className="text-xs text-gray-400">
        Last updated: <ClientDate dateString={inrUpdatedAt} />
      </div>

      {isAdmin &&
        (editing ? (
          <div className="flex flex-col gap-2 mt-2">
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={delta}
                onChange={e => setDelta(Number(e.target.value))}
                className="w-32 text-2xl"
                disabled={loading}
                placeholder="Amount to add/subtract"
              />
              <span className="text-xs text-gray-500">(use negative to subtract)</span>
            </div>
            <div className="text-xs text-gray-600">
              New balance: <b>₹ {inrBalance + delta}</b>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} disabled={loading || delta === 0}>
                Save
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => { setEditing(false); setDelta(0); }}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button size="sm" className="mt-2" onClick={() => setEditing(true)}>
            Add/Subtract Amount
          </Button>
        ))}
    </div>
  )
}
