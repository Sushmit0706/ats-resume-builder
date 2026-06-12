import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import TagIcon from '@mui/icons-material/Tag';
import type { KeywordDensityItem } from '@/types/parser';

interface Props {
  keywordDensity: KeywordDensityItem[];
  missingKeywords: string[];
  actionVerbsFound: string[];
  actionVerbsMissing: string[];
}

const CATEGORY_COLORS: Record<string, { bg: string; color: string; border: string }> = {
  Technical:   { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  'Soft Skill':{ bg: '#f5f3ff', color: '#6d28d9', border: '#ddd6fe' },
  'Power Word':{ bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
};

const KeywordAnalysisPanel: React.FC<Props> = ({
  keywordDensity,
  missingKeywords,
  actionVerbsFound,
  actionVerbsMissing,
}) => {
  const [tab, setTab] = useState(0);

  const maxCount = Math.max(...keywordDensity.map((k) => k.count), 1);

  const grouped = keywordDensity.reduce<Record<string, KeywordDensityItem[]>>((acc, k) => {
    (acc[k.category] = acc[k.category] ?? []).push(k);
    return acc;
  }, {});

  return (
    <Box>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{
          mb: 2,
          minHeight: 36,
          '& .MuiTab-root': { minHeight: 36, fontSize: '0.75rem', textTransform: 'none', fontWeight: 600, py: 0 },
          '& .MuiTabs-indicator': { backgroundColor: '#6366f1' },
          '& .Mui-selected': { color: '#6366f1 !important' },
        }}
      >
        <Tab label={`Found (${keywordDensity.length})`} />
        <Tab label={`Missing (${missingKeywords.length})`} />
        <Tab label={`Action Verbs`} />
      </Tabs>

      {/* Tab 0: Found Keywords */}
      {tab === 0 && (
        <Box>
          {Object.entries(grouped).map(([cat, items]) => {
            const style = CATEGORY_COLORS[cat] ?? { bg: '#f9fafb', color: '#374151', border: '#e5e7eb' };
            return (
              <Box key={cat} sx={{ mb: 2 }}>
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#6b7280', mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {cat}
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                  {items.map((kw) => (
                    <Box key={kw.keyword} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography
                        sx={{
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          color: style.color,
                          width: 130,
                          flexShrink: 0,
                          backgroundColor: style.bg,
                          px: 1,
                          py: 0.25,
                          borderRadius: '4px',
                          border: `1px solid ${style.border}`,
                          textAlign: 'center',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {kw.keyword}
                      </Typography>
                      <Box sx={{ flex: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={(kw.count / maxCount) * 100}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: '#f3f4f6',
                            '& .MuiLinearProgress-bar': { backgroundColor: style.color, borderRadius: 3 },
                          }}
                        />
                      </Box>
                      <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#374151', minWidth: 24, textAlign: 'right' }}>
                        ×{kw.count}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            );
          })}
          {keywordDensity.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <SearchOffIcon sx={{ fontSize: 40, color: '#d1d5db', mb: 1 }} />
              <Typography sx={{ fontSize: '0.875rem', color: '#9ca3af' }}>No keywords found.</Typography>
            </Box>
          )}
        </Box>
      )}

      {/* Tab 1: Missing Keywords */}
      {tab === 1 && (
        <Box>
          <Typography sx={{ fontSize: '0.75rem', color: '#6b7280', mb: 1.5, lineHeight: 1.5 }}>
            These industry keywords were <strong>not detected</strong> in your resume. Add relevant ones to improve ATS match rate.
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {missingKeywords.map((kw) => (
              <Chip
                key={kw}
                label={kw}
                size="small"
                icon={<TagIcon sx={{ fontSize: '14px !important' }} />}
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: '#fef2f2',
                  color: '#dc2626',
                  border: '1px solid #fca5a5',
                  height: 26,
                }}
              />
            ))}
          </Box>
          {missingKeywords.length === 0 && (
            <Typography sx={{ fontSize: '0.875rem', color: '#059669', fontWeight: 600 }}>
              ✓ All major industry keywords were found!
            </Typography>
          )}
        </Box>
      )}

      {/* Tab 2: Action Verbs */}
      {tab === 2 && (
        <Box>
          {actionVerbsFound.length > 0 && (
            <Box sx={{ mb: 2.5 }}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669', mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                ✓ Found ({actionVerbsFound.length})
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {actionVerbsFound.map((v) => (
                  <Chip
                    key={v}
                    label={v}
                    size="small"
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: '#f0fdf4',
                      color: '#15803d',
                      border: '1px solid #bbf7d0',
                      height: 24,
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}
          {actionVerbsMissing.length > 0 && (
            <Box>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#ea580c', mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                ✗ Recommended but Missing ({actionVerbsMissing.length})
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {actionVerbsMissing.map((v) => (
                  <Chip
                    key={v}
                    label={v}
                    size="small"
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: '#fff7ed',
                      color: '#c2410c',
                      border: '1px solid #fed7aa',
                      height: 24,
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default KeywordAnalysisPanel;
