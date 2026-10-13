import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { logSecurityEvent } from '@/lib/securityLogger';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logSecurityEvent({
      type: 'EXCEPTION_CAUGHT',
      message: error.message || 'Unhandled UI runtime error',
      context: {
        componentStack: errorInfo.componentStack?.slice(0, 300),
      },
    });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <Card className="w-full max-w-md border-border/80 shadow-lg">
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mb-2">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <CardTitle className="text-xl">Terjadi Kendala Teknis</CardTitle>
              <CardDescription>
                Aplikasi mengalami kendala sementara saat memuat data. Mohon muat ulang halaman atau kembali ke beranda.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center text-xs text-muted-foreground">
              {process.env.NODE_ENV !== 'production' && this.state.error && (
                <div className="p-3 bg-muted rounded text-left font-mono overflow-auto max-h-32 mb-2">
                  {this.state.error.message}
                </div>
              )}
              <p>Peristiwa ini telah dicatat demi keamanan dan peningkatan sistem.</p>
            </CardContent>
            <CardFooter className="flex gap-2 justify-center">
              <Button variant="outline" size="sm" onClick={() => window.location.href = '/'}>
                <Home className="w-4 h-4 mr-1.5" /> Beranda
              </Button>
              <Button size="sm" onClick={this.handleReset}>
                <RefreshCw className="w-4 h-4 mr-1.5" /> Muat Ulang
              </Button>
            </CardFooter>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
