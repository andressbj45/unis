import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function CatalogGrid({ 
  catalog, 
  onSelectItem, 
  isLoading, 
  currentPage,
  totalPages,
  onPageChange
}) {
  
  const calculateDisplayPrice = (item) => {
    const basePrice = item.base_price || 0;
    const embroideryCost = (item.embroidery_required && item.embroidery_cost) ? item.embroidery_cost : 0;
    return basePrice + embroideryCost;
  };

  return (
    <div className="space-y-6">
      {/* Product Grid */}
      <Card className="shadow-lg border-none">
        <CardContent className="p-8">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-56 w-full rounded-xl" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {catalog.map((item) => (
                  <div
                    key={item.id}
                    className="cursor-pointer rounded-2xl border border-gray-200 hover:shadow-2xl hover:border-sky-300 transition-all duration-300 group bg-white"
                    onClick={() => onSelectItem(item.id)}
                  >
                    <div className="p-6">
                      <div className="overflow-hidden rounded-xl mb-6">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-56 object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="space-y-3">
                        <h3 className="font-bold text-gray-800 text-lg leading-tight group-hover:text-sky-700 transition-colors">
                          {item.name}
                        </h3>
                        <div className="flex justify-between items-center">
                          <div>
                            <Badge className="bg-sky-100 text-sky-800 border-sky-200 font-semibold">
                              ${calculateDisplayPrice(item).toFixed(2)}
                              {item.sizes_pricing?.length > 0 && '+'}
                            </Badge>
                          </div>
                          <span className="text-sm text-gray-500 capitalize bg-gray-100 px-3 py-1 rounded-full">
                            {item.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8 pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center gap-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>
                  
                  <div className="flex items-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        onClick={() => onPageChange(page)}
                        className={`w-10 h-10 p-0 ${
                          currentPage === page ? 'bg-sky-600 hover:bg-sky-700' : ''
                        }`}
                      >
                        {page}
                      </Button>
                    ))}
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-2"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}