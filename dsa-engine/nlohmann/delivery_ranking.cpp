
#include <iostream>
#include <vector>
#include <algorithm>
#include <string>
#include "json.hpp"

using namespace std;
using json = nlohmann::json;

struct DeliveryPartner {
    int partner_id;
    double distance;
    double eta;
    int workload;
    bool available;
    double score;
};

// Read availability
bool getAvailability(const json& item) {
    if (!item.contains("available")) return false;

    const auto& value = item["available"];

    if (value.is_boolean()) return value.get<bool>();
    if (value.is_number()) return value.get<double>() == 1;

    if (value.is_string()) {
        string s = value.get<string>();
        return s == "true" || s == "1" || s == "yes";
    }

    return false;
}

// Calculate ranking score
double calculatePartnerScore(DeliveryPartner p) {
    double distanceScore = max(0.0, 100.0 - p.distance * 10);
    double etaScore = max(0.0, 100.0 - p.eta * 2);
    double workloadScore = max(0.0, 100.0 - p.workload * 20);

    return 0.4 * distanceScore
         + 0.4 * etaScore
         + 0.2 * workloadScore;
}

// Compare partners
bool comparePartners(
    const DeliveryPartner& a,
    const DeliveryPartner& b
) {
    if (a.score != b.score) return a.score > b.score;
    if (a.eta != b.eta) return a.eta < b.eta;
    return a.partner_id < b.partner_id;
}

int main() {
    string input, line;

    while (getline(cin, line)) {
        input += line;
    }

    try {
        json request = json::parse(input);

        if (!request.contains("partners") ||
            !request["partners"].is_array()) {
            throw runtime_error("Invalid partners data");
        }

        vector<DeliveryPartner> partners;

        for (const auto& item : request["partners"]) {
            if (!item.is_object()) continue;

            if (!item.contains("partner_id") ||
                !item["partner_id"].is_number() ||
                !item.contains("distance") ||
                !item["distance"].is_number() ||
                !item.contains("eta") ||
                !item["eta"].is_number() ||
                !item.contains("workload") ||
                !item["workload"].is_number()) {
                continue;
            }

            DeliveryPartner p{};

            p.partner_id = item["partner_id"].get<int>();
            p.distance = item["distance"].get<double>();
            p.eta = item["eta"].get<double>();
            p.workload = item["workload"].get<int>();
            p.available = getAvailability(item);

            if (p.partner_id <= 0 ||
                p.distance < 0 ||
                p.eta < 0 ||
                p.workload < 0 ||
                !p.available) {
                continue;
            }

            p.score = calculatePartnerScore(p);
            partners.push_back(p);
        }

        sort(
            partners.begin(),
            partners.end(),
            comparePartners
        );

        json result = json::array();

        for (const auto& p : partners) {
            result.push_back({
                {"partner_id", p.partner_id},
                {"distance", p.distance},
                {"eta", p.eta},
                {"workload", p.workload},
                {"score", p.score}
            });
        }

        cout << result.dump() << endl;
    }
    catch (const exception& e) {
        cout << json{{"error", e.what()}}.dump() << endl;
    }

    return 0;
}
