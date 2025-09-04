import { SmsMessage } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MessageModalProps {
  message: SmsMessage | null;
  isOpen: boolean;
  onClose: () => void;
}

export function MessageModal({ message, isOpen, onClose }: MessageModalProps) {
  const { toast } = useToast();

  if (!message) return null;

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(date));
  };

  const formatPhoneNumber = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    const match = cleaned.match(/^1?(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `+1 (${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phone;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'received':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'processed':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'processing':
        return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      case 'failed':
        return 'bg-red-100 text-red-800 hover:bg-red-200';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    }
  };

  const copyRawData = async () => {
    try {
      await navigator.clipboard.writeText(message.rawWebhookData || 'No raw data available');
      toast({
        title: "Copied to clipboard",
        description: "Raw webhook data has been copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Failed to copy raw data to clipboard",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle data-testid="modal-title">Message Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-muted-foreground mb-1 block">From</Label>
              <div className="font-mono text-foreground" data-testid="modal-from">
                {formatPhoneNumber(message.from)}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground mb-1 block">Received</Label>
              <div className="text-foreground" data-testid="modal-timestamp">
                {formatDate(message.receivedAt)}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground mb-1 block">Carrier</Label>
              <div className="text-foreground" data-testid="modal-carrier">
                {message.carrier || 'Unknown'}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground mb-1 block">Status</Label>
              <Badge className={getStatusColor(message.status)} data-testid="modal-status">
                {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
              </Badge>
            </div>
          </div>
          <div>
            <Label className="text-sm font-medium text-muted-foreground mb-2 block">Message Content</Label>
            <div className="bg-muted p-4 rounded-lg text-foreground whitespace-pre-wrap" data-testid="modal-content">
              {message.body}
            </div>
            <div className="text-xs text-muted-foreground mt-2" data-testid="modal-char-count">
              {message.characterCount} characters
            </div>
          </div>
          {message.rawWebhookData && (
            <div>
              <Label className="text-sm font-medium text-muted-foreground mb-2 block">Raw Webhook Data</Label>
              <pre className="bg-secondary p-4 rounded-lg text-xs text-secondary-foreground overflow-x-auto font-mono" data-testid="modal-raw-data">
                {JSON.stringify(JSON.parse(message.rawWebhookData), null, 2)}
              </pre>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button
            variant="outline"
            onClick={copyRawData}
            data-testid="button-copy-raw"
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy Raw Data
          </Button>
          <Button onClick={onClose} data-testid="button-close-modal">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
