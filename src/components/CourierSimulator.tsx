import { useState, useCallback } from 'react';
import { Send, Loader2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { CourierSelect } from './CourierSelect';
import { ObstaclePhotoUpload } from './ObstaclePhotoUpload';
import { reportObstacle } from '@/services/api';
import type { Courier } from '@/types/domain';

interface CourierSimulatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  couriers: Courier[];
}

/**
 * Courier obstacle simulator dialog.
 *
 * - Select a live courier from dropdown
 * - Upload a photo (image, ≤5 MB)
 * - Describe the obstacle
 * - Submits as FormData to /obstacles/report
 * - Toast confirmation on success
 */
export function CourierSimulator({ open, onOpenChange, couriers }: CourierSimulatorProps) {
  const [courierId, setCourierId] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reset = useCallback(() => {
    setCourierId('');
    setPhoto(null);
    setDescription('');
    setLat('');
    setLng('');
    setSubmitting(false);
  }, []);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      onOpenChange(next);
      if (!next) {
        // Reset on close (after animation)
        setTimeout(reset, 200);
      }
    },
    [onOpenChange, reset],
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!courierId) {
        toast.error('Please select a courier.');
        return;
      }
      if (!description.trim()) {
        toast.error('Please describe the obstacle.');
        return;
      }

      setSubmitting(true);

      const formData = new FormData();
      formData.append('courierId', courierId);
      formData.append('description', description.trim());
      if (photo) formData.append('photo', photo);
      if (lat) formData.append('lat', lat);
      if (lng) formData.append('lng', lng);

      try {
        await reportObstacle(formData);
        toast.success('Obstacle report submitted successfully');
        handleOpenChange(false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Submission failed';
        toast.error(message, { icon: <AlertTriangle className="h-4 w-4" /> });
        setSubmitting(false);
      }
    },
    [courierId, description, photo, lat, lng, handleOpenChange],
  );

  const canSubmit = courierId && description.trim() && !submitting;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-status-warning" aria-hidden="true" />
            Report Obstacle
          </DialogTitle>
          <DialogDescription>
            Simulate an obstacle encountered by a courier. The AI Dispatcher will reroute accordingly.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Courier */}
          <div className="space-y-1.5">
            <Label htmlFor="courier">Courier</Label>
            <CourierSelect
              couriers={couriers}
              value={courierId}
              onChange={setCourierId}
              disabled={submitting}
            />
          </div>

          {/* Photo */}
          <div className="space-y-1.5">
            <Label>Photo (optional)</Label>
            <ObstaclePhotoUpload
              file={photo}
              onChange={setPhoto}
              disabled={submitting}
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="e.g. Road closed due to flooding"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          {/* Location (optional lat/lng) */}
          <div className="space-y-1.5">
            <Label>Location (optional)</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                step="any"
                placeholder="Latitude"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                disabled={submitting}
              />
              <Input
                type="number"
                step="any"
                placeholder="Longitude"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                disabled={submitting}
              />
            </div>
          </div>

          <Separator />

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!canSubmit}
              className="min-w-[120px]"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting…
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" aria-hidden="true" />
                  Submit
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
